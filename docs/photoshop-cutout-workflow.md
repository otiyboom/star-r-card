# 图片抠图工作流（Photoshop + AI Matting）

> 适用场景：把角色卡/立绘从复杂背景（装饰边框、金色圆环、标题文字）中抠出来，输出透明 PNG，并生成带钢笔路径的可编辑 PSD。
> 本文以 `temp/images/image (5).png`（阿贝多角色卡，1500×3798）为例整理，下次可直接按流程执行。

---

## 0. 一句话结论

- **可以用钢笔工具**，但不建议让 AI 手动逐点描。正确做法是：**AI 生成 alpha → Photoshop 把 alpha 轮廓转成钢笔路径（`makeWorkPath`）→ 输出 PSD/PNG**。
- Photoshop MCP 目前只有 `photoshop_execute_script` 等工具，**没有专门的钢笔工具 API**；所有路径/蒙版操作都要通过 ExtendScript 执行。
- 当原图存在**文字压在人物上**时，任何自动抠图都无法还原被遮住的像素，必须用内容识别/修补做局部重建。

---

## 1. 环境检查（每次先做）

### 1.1 确认 Photoshop MCP 是否真的连上

` .trae/mcp.json` 中已配置：

```json
{
  "mcpServers": {
    "photoshop": {
      "command": "D:\\AppData\\nvm\\nodejs\\node.exe",
      "args": ["C:\\Users\\LBML\\.cache\\photoshop-mcp-runtime\\node_modules\\@alisaitteke\\photoshop-mcp\\dist\\index.js"],
      "env": {
        "PHOTOSHOP_MCP_HOME": "C:\\Users\\LBML\\.cache\\photoshop-mcp-home",
        "LOG_LEVEL": "1"
      }
    }
  }
}
```

检查方式：在会话里用 `ToolSearch` 搜索 `photoshop`。

- 能查到 `mcp_photoshop_*` 工具：MCP 正常，可直接用。
- 查不到：MCP 没有启动/没有在当前会话启用，需要重启 Trae 或在 MCP 设置里启用；也可以确认进程：

```powershell
Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -match 'photoshop' } | Select-Object ProcessId, CommandLine
```

> 本次实际遇到：只有 Photoshop 自带的 Generator 进程和 `photoshop-mcp/dist/ui/cli.js`（UI，端口 5174），MCP 服务本身没有启动，所以会话里没有 photoshop 工具。

### 1.2 兜底方案：直接用 COM 驱动 Photoshop

即使 MCP 没连上，只要 Photoshop 在运行，就可以用 COM 执行 ExtendScript：

```powershell
$ps = New-Object -ComObject Photoshop.Application
$ps.DoJavaScript("app.name + ' | ' + app.version")
# 输出：Adobe Photoshop | 22.0.0
```

执行脚本文件：

```powershell
$ps = New-Object -ComObject Photoshop.Application
$jsx = Get-Content -Raw 'path\to\script.jsx'
$ps.DoJavaScript($jsx)
```

注意：JSX 里用 `return` 返回结果时，`DoJavaScript` 会直接拿到字符串。

---

## 2. 工作流总览

```
原图分析（文字/装饰是否压住人物）
        │
        ├─ 无遮挡 ──> AI 抠图（BiRefNet-lite）──> alpha 检查 ──> PS 路径/PSD/PNG
        │
        └─ 有文字遮挡 ──> 分区 AI 抠图 + 文字区域修补 ──> alpha 检查 ──> PS 路径/PSD/PNG
```

本次的分区策略：

| 区域 | 方法 | 作用 |
| --- | --- | --- |
| 全图（填充成正方形） | BiRefNet-lite | 去掉金色圆环、边框、标题、背景，上半身/披风干净 |
| 全图（直接拉伸成 1024²） | BiRefNet-lite | 保住小腿、鞋、剑，但会带文字 |
| 下半身切片 (0,2300)-(1500,3798) | BiRefNet-lite | 单独补全腿部和鞋 |
| 合成 | `alpha = P ∪ (L ∩ 包络)` | 上半身取干净版，下半身取切片版 |
| 文字区域 | OpenCV `inpaint` | 去掉压在人身上的标题/台词 |

---

## 3. 选型结论（实测）

| 模型 | 大小 | 结果 |
| --- | --- | --- |
| Photoshop 选择主体（`autoCutout`） | - | 把金色圆环、标题、台词全部当主体，不可用 |
| isnet-anime | 168 MB | 几乎整张卡都保留（圆环、文字、背景），不可用 |
| RMBG-1.4 (IS-Net) | 168 MB | 几乎保留全图，不可用 |
| **BiRefNet-lite** | 214 MB | **最佳**：能去掉圆环/边框/文字；正方形填充版会漏掉下半身，需要切片补 |

> 不要用 `rembg` 库：该版本 `import rembg` 会卡在 `pymatting` 的 numba 编译上（CPU 空转数分钟）。直接拿 ONNX 文件用 `onnxruntime` 推理即可。

---

## 4. 模型下载

优先用 `hf-mirror.com`（GitHub 直连会超时；ghproxy 只有约 200KB/s，HF 镜像约 20MB/s）。

模型统一放在用户缓存目录（不依赖 PATH，也不依赖项目 temp）：

```powershell
$models = "$env:USERPROFILE\.cache\cutout-models"
New-Item -ItemType Directory -Force $models | Out-Null

# BiRefNet-lite（本次主模型）
curl.exe -L -o "$models\birefnet-lite.onnx" `
  "https://hf-mirror.com/onnx-community/BiRefNet_lite-ONNX/resolve/main/onnx/model.onnx"

# isnet-anime（备用，效果不如 BiRefNet）
curl.exe -L -o "$models\isnet-anime.onnx" `
  "https://hf-mirror.com/jellybox/isnet-anime/resolve/main/isnet-anime_1024.onnx"
```

本机实际位置：

```
C:\Users\LBML\.cache\cutout-models\birefnet-lite.onnx
C:\Users\LBML\.cache\cutout-models\isnet-anime.onnx
```

校验大小：`birefnet-lite.onnx` ≈ 224,005,088 字节；`isnet-anime.onnx` ≈ 176,069,933 字节。

> 没有配置任何系统 PATH 或持久环境变量。`onnxruntime` 是通过绝对路径加载模型；之前只在单次 PowerShell 进程里临时设置过 `REMBG_HOME`，进程结束即失效。

Python 依赖：

```powershell
python -m pip install --no-cache-dir numpy onnxruntime opencv-python-headless scipy pillow -i https://pypi.tuna.tsinghua.edu.cn/simple
```

---

## 5. AI 抠图（BiRefNet-lite）

### 5.1 预处理/后处理参数（必须一致）

- 输入：`RGB → resize(1024,1024, LANCZOS) → /255 → (x - mean) / std`
  - `mean = [0.485, 0.456, 0.406]`
  - `std = [0.229, 0.224, 0.225]`
- 输出：`sigmoid` → `min-max` 归一化 → `resize` 回原尺寸（LANCZOS）→ 灰度 alpha。

### 5.2 全图推理脚本（正方形填充，输出最干净）

```python
import numpy as np, onnxruntime as ort
from PIL import Image

SRC = r"temp/images/image (5).png"
MODEL = r"C:/Users/LBML/.cache/cutout-models/birefnet-lite.onnx"

im = Image.open(SRC).convert("RGB")
w, h = im.size
side = max(w, h)
canvas = Image.new("RGB", (side, side), im.getpixel((5, 5)))
ox, oy = (side - w) // 2, (side - h) // 2
canvas.paste(im, (ox, oy))

arr = np.asarray(canvas.resize((1024, 1024), Image.Resampling.LANCZOS), dtype=np.float32) / 255.0
arr = (arr - np.array([0.485, 0.456, 0.406], np.float32)) / np.array([0.229, 0.224, 0.225], np.float32)

sess = ort.InferenceSession(MODEL, providers=["CPUExecutionProvider"])
name = sess.get_inputs()[0].name
out = sess.run(None, {name: arr.transpose(2, 0, 1)[None, ...]})[0]
pred = 1 / (1 + np.exp(-out[:, 0, :, :]))
mi, ma = float(pred.min()), float(pred.max())
pred = (pred - mi) / max(ma - mi, 1e-6)

alpha = Image.fromarray((np.squeeze(pred) * 255).astype(np.uint8), "L")
alpha = alpha.resize((side, side), Image.Resampling.LANCZOS).crop((ox, oy, ox + w, oy + h))
alpha.save("temp/images/alpha_full.png")   # P
```

### 5.3 下半身切片推理（补腿/鞋/剑）

```python
box = (0, 2300, 1500, 3798)          # 下半身
crop = im.crop(box)
cw, ch = crop.size
side = max(cw, ch)
canvas = Image.new("RGB", (side, side), im.getpixel((5, 5)))
canvas.paste(crop, ((side - cw) // 2, (side - ch) // 2))
# 预处理同上……得到 alpha_crop
alpha_tile = Image.new("L", (w, h), 0)
alpha_tile.paste(alpha_crop, (box[0], box[1]))
alpha_tile.save("temp/images/alpha_lower.png")   # L
```

### 5.4 两种输入方式的差异（重要）

- **正方形填充**：背景信息均匀，圆环/文字不会被当成主体；但 3798 高的人物缩到 1024，小腿容易被文字带掉。
- **直接拉伸成 1024²**：人物在画面中更大，腿/鞋能保留；但标题文字也会被保留。
- 结论：上半身用填充版，下半身用切片版，再合成。

---

## 6. 蒙版后处理（针对文字遮挡）

### 6.1 先定位文字与人物是否重叠

生成带坐标网格的截图，确认标题/台词的实际坐标。本次结论：

| 文字 | 大致范围 (x, y) |
| --- | --- |
| 大标题「阿贝多」 | x 750–1400，y 2570–2790（左端压到腿/披风下沿） |
| ALBEDO | x 500–750，y 2700–2790 |
| 台词两行 | x 50–1470，y 2805–3070（压在两腿上） |
| 左下信息 | x 50–480，y 3280–3780 |

### 6.2 合成蒙版 + 修补文字

思路：

1. `alpha = P ∪ (L ∩ 下半身包络)`，包络用于排除台词在背景上的部分。
2. 文字像素检测：`min(R,G,B) > 阈值` 且 `max-min < 饱和度阈值`，只在文字区域内生效。
3. 只在 `alpha` 内部做 `cv2.inpaint`，不改变 alpha 形状（被文字遮住的区域仍然保留为前景）。

```python
import numpy as np, cv2
from PIL import Image, ImageDraw

P = np.array(Image.open("temp/images/alpha_full.png")) / 255.0
L = np.array(Image.open("temp/images/alpha_lower.png")) / 255.0
rgb = np.array(Image.open(SRC).convert("RGB"))
h, w = rgb.shape[:2]

# 下半身/剑的包络
env_img = Image.new("L", (w, h), 0)
d = ImageDraw.Draw(env_img)
d.rectangle([420, 2460, 1010, h], fill=255)
d.polygon([(0, 3450), (0, 3120), (430, 2640), (430, h), (0, h)], fill=255)
env = np.array(env_img) > 0

alpha = np.maximum(P, np.where(env, L, 0))
alpha[alpha < 0.02] = 0

mx = rgb.max(axis=2).astype(float)
mn = rgb.min(axis=2).astype(float)
sat = mx - mn
text = np.zeros((h, w), bool)

def zone(y0, y1, x0, x1, vmin, smax):
    z = np.zeros((h, w), bool); z[y0:y1, x0:x1] = True
    text[(mn > vmin) & (sat < smax) & z & (alpha > 0.5)] = True

zone(2570, 2790, 750, 1100, 243, 18)   # 标题压腿
zone(2700, 2790, 500, 750, 175, 45)    # ALBEDO
zone(2805, 3070, 50, 1470, 150, 60)    # 台词
zone(3280, 3780, 50, 480, 170, 50)     # 左下信息

paint = cv2.dilate((text * 255).astype(np.uint8), np.ones((3, 3), np.uint8), 2)
fixed = cv2.inpaint(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), paint, 5, cv2.INPAINT_TELEA)
fixed = cv2.cvtColor(fixed, cv2.COLOR_BGR2RGB)

out = np.dstack([fixed, (alpha * 255).astype(np.uint8)])
Image.fromarray(out, "RGBA").save("temp/images/albedo-final.png")
```

> 阈值/区域必须按新图重新确认，不能照抄。建议每次先输出 1:1 放大图 + 红色 alpha 边界，检查缺口和文字残留。

---

## 7. Photoshop：透明 PNG + 钢笔路径 + PSD

### 7.1 核心思路

1. 打开 AI 抠图 PNG。
2. 选中透明区域（`Chnl/Trsp`）→ `selection.makeWorkPath(1.5)`，得到真正的钢笔路径。
3. 重命名路径为「阿贝多-轮廓」。
4. 把原图作为隐藏底层粘贴进来，对齐。
5. 保存 PSD（保留路径和图层）。
6. `ExportOptionsSaveForWeb` 导出透明 PNG。

### 7.2 完整 JSX

```javascript
#target photoshop
(function () {
    var base = "d:/MyProject/me_project/star-r-card2/temp/images/";
    var cutPath = base + "albedo-final.png";
    var srcPath = base + "image (5).png";
    var psdOut = base + "albedo-cutout.psd";
    var pngOut = base + "albedo-cutout.png";

    var oldDialogs = app.displayDialogs;
    app.displayDialogs = DialogModes.NO;
    var cutDoc = null, srcDoc = null;

    try {
        cutDoc = app.open(new File(cutPath));

        // 透明度 -> 选区
        var d = new ActionDescriptor();
        var r = new ActionReference();
        r.putProperty(charIDToTypeID("Chnl"), charIDToTypeID("fsel"));
        d.putReference(charIDToTypeID("null"), r);
        var r2 = new ActionReference();
        r2.putEnumerated(charIDToTypeID("Chnl"), charIDToTypeID("Chnl"), charIDToTypeID("Trsp"));
        d.putReference(charIDToTypeID("T   "), r2);
        executeAction(charIDToTypeID("setd"), d, DialogModes.NO);

        // 选区 -> 钢笔路径
        cutDoc.selection.makeWorkPath(1.5);
        cutDoc.pathItems[0].name = "阿贝多-轮廓";
        cutDoc.selection.deselect();

        // 原图作为隐藏底层
        srcDoc = app.open(new File(srcPath));
        srcDoc.selection.selectAll();
        srcDoc.selection.copy();
        srcDoc.close(SaveOptions.DONOTSAVECHANGES);
        srcDoc = null;

        var cutLayer = cutDoc.activeLayer;
        cutLayer.name = "阿贝多";
        var bgLayer = cutDoc.paste();
        bgLayer.name = "原图";
        bgLayer.visible = false;
        bgLayer.move(cutDoc.layers[cutDoc.layers.length - 1], ElementPlacement.PLACEAFTER);
        cutDoc.activeLayer = cutLayer;

        // 保存 PSD
        var psdOpts = new PhotoshopSaveOptions();
        psdOpts.layers = true;
        psdOpts.embedColorProfile = true;
        psdOpts.alphaChannels = true;
        cutDoc.saveAs(new File(psdOut), psdOpts, false, Extension.LOWERCASE);

        // 导出透明 PNG
        var expOpts = new ExportOptionsSaveForWeb();
        expOpts.format = SaveDocumentType.PNG;
        expOpts.PNG8 = false;
        expOpts.transparency = true;
        expOpts.interlaced = false;
        cutDoc.exportDocument(new File(pngOut), ExportType.SAVEFORWEB, expOpts);

        cutDoc.close(SaveOptions.DONOTSAVECHANGES);
        return "OK";
    } catch (e) {
        return "ERROR line " + e.line + ": " + e.message;
    } finally {
        app.displayDialogs = oldDialogs;
    }
})();
```

### 7.3 手动精修（可选）

1. 打开 PSD，选「阿贝多-轮廓」路径，用**直接选择工具（白箭头）**拖动锚点/手柄。
2. 路径改成选区后，可重新生成图层蒙版。
3. 文字遮住的区域：用套索圈出 → `编辑 > 内容识别填充`（Content-Aware Fill）修补。
4. 发丝边缘：`选择并遮住` → 调整半径/平滑/羽化。

---

## 8. 验收清单

- [ ] 透明 PNG 在棋盘格/品红底上无白色/金色残留。
- [ ] 金色圆环、边框、标题、台词均不在 alpha 内。
- [ ] 头发、手指、披风下摆、剑刃边缘无锯齿、无缺口。
- [ ] 腿部没有被文字切掉；文字覆盖处无明显涂抹。
- [ ] PSD 内路径数量正确（本次 1 条路径、4 条子路径、约 250 个锚点）。
- [ ] PSD 图层：「阿贝多」可见、「原图」隐藏。

---

## 9. 常见问题

| 现象 | 原因/解决 |
| --- | --- |
| `ToolSearch` 搜不到 photoshop | MCP 服务没启动；重启 Trae 或启用 MCP。可用 COM 兜底 |
| Photoshop 错误 1220「非法参数」 | 选择主体相关 ID 用 `stringIDToTypeID`，不要用 `charIDToTypeID`：`stringIDToTypeID("autoCutout")`、`stringIDToTypeID("sampleAllLayers")` |
| GitHub 下载模型超时/空响应 | 用 `hf-mirror.com`；不要用 ghproxy（约 200KB/s） |
| `import rembg` 卡住、CPU 空转 | `pymatting` 的 numba 导入问题；绕过 rembg，直接用 `onnxruntime` |
| 抠图保留金色圆环/文字 | 换成 BiRefNet-lite；不要用选择主体/isnet-anime/RMBG-1.4 |
| 小腿/鞋缺失 | 增加下半身切片推理，与全图蒙版取并集 |
| 文字压在人身上 | 无法还原，只能按文字区域做内容识别/`cv2.inpaint`；放大检查残留 |
| 路径点太多/太碎 | `makeWorkPath` 容差调大（本次 1.5）；或手动删减锚点 |

---

## 10. 下次快速执行清单

1. 确认 Photoshop 已启动；`DoJavaScript("app.version")` 能返回版本。
2. 用 `ToolSearch` 查 photoshop MCP；查不到就走 COM。
3. 打开原图，检查是否有文字/装饰压在人物上，记录大致坐标。
4. 确认 `C:\Users\LBML\.cache\cutout-models\birefnet-lite.onnx` 存在，不存在则从 HF 镜像下载。
5. 跑「正方形填充」全图推理 → `alpha_full.png`。
6. 跑下半身切片推理 → `alpha_lower.png`。
7. 合成 alpha，输出品红/棋盘格预览，1:1 检查缺口。
8. 按文字区域做 `cv2.inpaint`，再检查。
9. 执行第 7 节 JSX：生成 PSD（含钢笔路径）+ 透明 PNG。
10. 按第 8 节清单验收，交付。

---

## 11. 本次产物与文件位置

| 文件 | 说明 |
| --- | --- |
| `temp/images/albedo-cutout.png` | 最终透明 PNG（1500×3798） |
| `temp/images/albedo-cutout.psd` | 含「阿贝多」图层、「原图」隐藏层、`阿贝多-轮廓` 钢笔路径 |
| `temp/images/_deliverable_preview.png` | 棋盘格预览 |
| `C:\Users\LBML\.cache\cutout-models\birefnet-lite.onnx` | 主模型（用户缓存目录） |
| `C:\Users\LBML\.cache\cutout-models\isnet-anime.onnx` | 备用模型 |

已知瑕疵：腿部台词覆盖处有轻微涂抹；披风右下角边缘沿文字轮廓切割，放大可见。需要更高精度时按 7.3 手动精修。
