@echo off
echo 正在启动关键帧动画排版系统...
echo.
echo 请确保您已经安装了Python
echo 如果没有安装Python，请访问 https://www.python.org/downloads/
echo.
echo 启动服务器...
python -m http.server 8000
echo.
echo 服务器已启动！
echo 请在浏览器中访问: http://localhost:8000
echo.
echo 按任意键退出...
pause > nul 