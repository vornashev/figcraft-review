#!/bin/sh
# Puts figcraft-review (the CLI) and figcraft-agent (the chat) on PATH as links into this folder,
# so keep the folder where it is. PREFIX defaults to ~/.local (links in ~/.local/bin).
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
BIN="${PREFIX:-$HOME/.local}/bin"
mkdir -p "$BIN"
if [ "$(uname -s)" = Linux ] && [ -f "$HERE/plugin/figcraft-plugin.json" ]; then
    # Commands and the plugin import keep this path across release switches.
    manager=$(cd "$BIN/.." && pwd)/lib/figcraft-review
    mkdir -p "$manager"
    if [ "$HERE" != "$manager/current" ]; then
        ln -sfnT "$HERE" "$manager/current"
    fi
    HERE="$manager/current"
    ln -sfn "$HERE/agent/review.py" "$BIN/figcraft-review"
else
    cat >"$BIN/figcraft-review" <<SH
#!/bin/sh
exec python3 "$HERE/agent/review.py" "\$@"
SH
    chmod +x "$BIN/figcraft-review"
fi
ln -sf "$HERE/sidecar/figcraft-agent" "$BIN/figcraft-agent"
echo "Installed figcraft-review and figcraft-agent in $BIN"
case ":$PATH:" in *":$BIN:"*) ;; *) echo "Add $BIN to your PATH." ;; esac
command -v python3 >/dev/null || echo "python3 (3.11+) is needed."
echo "Open a project with figcraft-agent /path/to/project.figcraft"
echo "Desktop plugin: import $HERE/plugin/figcraft-plugin.json into FigCraft."
