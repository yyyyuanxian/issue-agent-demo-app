# Issue Agent Demo App

这是 Issue → PR Agent 的目标应用仓库。Agent 仓库通过 GitHub Actions 可复用工作流接收这里的 Issue，为任务看板实现功能、运行测试，并在这里创建待审查的 PR。PR 通过人工审查和 CI 后可自动合并；合并到 `main` 后网站自动部署到 GitHub Pages。

## 演示流程

1. 按下文配置 Actions、模型、分支保护和 Pages。
2. 新建 Issue 描述一个小而可验收的任务，例如添加“全部 / 进行中 / 已完成”筛选。
3. 维护者给 Issue 添加 `agent:run` 标签。
4. 查看 Actions 运行与生成的 PR，人工检查变更并批准。
5. CI 通过后由 GitHub 自动合并，随后 Pages 部署更新。

示例需求见 [`docs/sample-issue.md`](docs/sample-issue.md)。

## GitHub 配置

### Agent 与模型

在 **Settings → Secrets and variables → Actions** 设置：

- Secret `ISSUE_AGENT_API_KEY`：支持 OpenAI Chat Completions 工具调用的模型服务密钥。
- Variable `ISSUE_AGENT_MODEL`：可选，默认 `deepseek-flash`。
- Variable `ISSUE_AGENT_BASE_URL`：可选，默认 `https://api.deepseek.com`。

在 **Settings → Actions → General** 确认允许此仓库使用公开的 reusable workflows。入口工作流调用 [`yyyyuanxian/issue-to-pr-agent`](https://github.com/yyyyuanxian/issue-to-pr-agent) 的 workflow_call 工作流；Agent 源码与模型调用密钥只在隔离的 solve job 中使用，创建 PR 的权限放在后续独立 job。

### 自动运行 PR 检查

建议创建一个只安装到此仓库的 GitHub App，授予 Contents 与 Pull requests 写权限。在 Actions 设置中添加 Variable `ISSUE_AGENT_APP_ID`，添加 Secret `ISSUE_AGENT_APP_PRIVATE_KEY`。Agent 用短期 App token 创建 PR，这样 GitHub 会自动启动 PR 检查。

未设置 App 时会退回 `GITHUB_TOKEN`。GitHub 对该 token 创建的 PR 会把后续检查置于等待维护者批准运行的状态；批准后 CI 才继续。

### 审查、自动合并与部署

在 **Settings → Branches** 为 `main` 加保护规则：

- 要求 pull request 合并。
- 至少 1 人批准。
- 要求状态检查 `site-and-agent-tests` 通过。
- 开启最新提交审批要求或让新提交失效旧审批。

在 **Settings → General** 开启 Allow auto-merge。确认上述分支保护已生效后，才设置 Variable `ISSUE_AGENT_AUTO_MERGE=true`。GitHub 会等到人工批准和 CI 通过后自动合并。

在 **Settings → Pages** 把 Build and deployment 来源设置为 **GitHub Actions**。`main` 每次更新后，部署工作流会再次运行 `npm test`，通过后发布 `site/`。

### 允许的改动范围

Agent 运行在无网络、无凭据的 Docker 容器里。它只能提交 `site/` 下的网页文件和 `tests_agent/` 下的测试，不能更改部署、工作流或基线测试。PR 发布 job 会重新检查变更清单和基准提交 SHA。

## 本地运行

需要 Node.js 24：

```powershell
npm test
```

当前样例页面无需服务端或外部依赖。

