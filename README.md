# 关键帧动画排版系统

这是一个基于Web的关键帧动画排版系统，可以创建动态的文本和图片排版动画。

## 功能特点

- 🎬 关键帧动画：支持设置多个关键帧，创建平滑的尺寸变化动画
- 🖼️ 图片轮播：8张图片根据尺寸变化自动轮播
- 📝 文本排版：支持多种字体和样式的文本排版
- 🎨 动画曲线：多种动画曲线选择（线性、缓入缓出、弹跳等）
- 📹 动画导出：可导出完整动画循环为WebM视频
- 📱 响应式设计：支持拖拽和输入方式调整画布尺寸

## 文件结构

```
项目文件夹/
├── index.html          # 主页面
├── style.css           # 样式文件
├── script.js           # 主要脚本
├── fonts/              # 字体文件夹（需要添加）
│   ├── Arsenal-Regular.ttf
│   ├── Arsenal-Bold.ttf
│   ├── Arsenal-Italic.ttf
│   ├── Inter_28pt-Regular.ttf
│   ├── Inter-Bold.ttf
│   └── LibreCaslonText-Regular.ttf
├── PIc/                # 图片文件夹
│   ├── 1immiscible闪.jpg
│   ├── 2immiscible闪.jpeg
│   ├── 3immiscible闪.jpg
│   ├── 4immiscible闪.JPG
│   ├── 5immiscible闪.JPG
│   ├── 6immiscible闪.JPG
│   ├── 7immiscible闪.JPG
│   └── 8immiscible闪.jpeg
└── README.md           # 说明文件
```

## 使用方法

### 1. 启动项目

由于浏览器安全限制，需要通过HTTP服务器访问：

**方法一：使用Python（推荐）**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**方法二：使用Node.js**
```bash
npx http-server
```

**方法三：使用Live Server（VS Code插件）**
在VS Code中安装Live Server插件，右键index.html选择"Open with Live Server"

### 2. 访问项目

打开浏览器，访问：
- Python: `http://localhost:8000`
- Node.js: `http://localhost:8080`
- Live Server: `http://localhost:5500`

### 3. 创建动画

1. **设置关键帧**：调整画布尺寸，点击"设置关键帧"
2. **调整动画时长**：使用"动画时长"滑块调整
3. **选择动画曲线**：从下拉菜单选择动画效果
4. **播放动画**：点击"播放动画"开始播放
5. **导出动画**：点击"导出动画"下载视频文件

## 字体文件说明

项目需要以下字体文件，请确保fonts文件夹中包含：

- **Arsenal-Regular.ttf** - Arsenal常规字体
- **Arsenal-Bold.ttf** - Arsenal粗体
- **Arsenal-Italic.ttf** - Arsenal斜体
- **Inter_28pt-Regular.ttf** - Inter常规字体
- **Inter-Bold.ttf** - Inter粗体
- **LibreCaslonText-Regular.ttf** - Libre Caslon常规字体

### 获取字体文件

这些字体可以从以下来源获取：
- Google Fonts
- Adobe Fonts
- 字体官网

## 浏览器兼容性

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+

## 注意事项

1. **必须通过HTTP服务器访问**：直接打开HTML文件无法正常工作
2. **需要字体文件**：确保fonts文件夹包含所有必需的字体文件
3. **导出功能**：需要现代浏览器支持MediaRecorder API
4. **图片文件**：确保PIc文件夹包含所有图片文件

## 故障排除

### 字体不显示
- 检查fonts文件夹是否存在
- 确认字体文件名与CSS中的路径匹配
- 检查字体文件是否损坏

### 图片不显示
- 检查PIc文件夹是否存在
- 确认图片文件名与代码中的路径匹配
- 检查图片文件是否损坏

### 导出功能不工作
- 确保使用现代浏览器（Chrome、Firefox等）
- 检查浏览器是否支持MediaRecorder API
- 确保设置了至少两个关键帧

## 技术支持

如有问题，请检查：
1. 浏览器控制台是否有错误信息
2. 网络连接是否正常
3. 文件路径是否正确 