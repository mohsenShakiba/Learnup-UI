# Test deployment

Every push to `main` runs the Deploy UI to test workflow. To rebuild the current commit, select the workflow in GitHub Actions, choose **Run workflow**, and select `main`.

The runner builds the React site with Node 24, then uploads only `dist` over SSH. The server verifies the archive checksum and checks the response from Nginx after switching releases. If the check fails, the previous site is restored. Recent releases are retained in `/opt/learnup/ui/releases`.

The production URLs use `/rest` on the same origin, including the SignalR hub. The server uses its own Nginx configuration. The repository's Dockerfile and build.ps1 are separate from this workflow.

The GitHub `test` environment permits only `main`. Its secrets are `DEPLOY_HOST`, `DEPLOY_KNOWN_HOSTS` (the pinned host key), and `DEPLOY_SSH_KEY` (the restricted UI key). No server credentials belong in Vite variables. See the Learnup API repository's deployment notes for the server setup.
