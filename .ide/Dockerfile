# .ide/Dockerfile
# 可根据需要指定基础镜像
FROM node:20

# 安装 code-server 和 vscode 常用插件
RUN curl -fsSL https://code-server.dev/install.sh | sh \
  && code-server --install-extension redhat.vscode-yaml \
  && code-server --install-extension dbaeumer.vscode-eslint \
  && code-server --install-extension eamodio.gitlens \
  # 安装 ai 代码助手插件
  && code-server --install-extension tencent-cloud.coding-copilot \
  && echo done

# 设置软件源(apt-get 源)
RUN sed -Ei "s/(deb|security).debian.org/mirrors.cloud.tencent.com/g" /etc/apt/sources.list.d/debian.sources
# 1 安装 ssh 服务，用于支持 VSCode 客户端通过 Remote-SSH 访问开发环境
# 2 安装常用工具软件, 如 git, wget, unzip
RUN apt-get update && apt-get install -y git wget unzip openssh-server locales
RUN locale-gen zh_CN.UTF-8
# 复制 vscode 自定义到容器中
COPY .ide/settings.json /root/.vscode-server/data/Machine/settings.json
COPY .ide/settings.json /root/.local/share/code-server/Machine/settings.json

# 指定字符集支持命令行输入中文（根据需要选择字符集）
ENV LANG zh_CN.UTF-8
ENV LANGUAGE zh_CN.UTF-8