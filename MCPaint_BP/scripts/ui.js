import { system } from "@minecraft/server";
import { canvasStore, GRID, PALETTE } from "./store.js";

const MARKS = {
  white: ".", light_gray: ",", gray: "+", black: "#",
  red: "r", orange: "o", yellow: "y", lime: "l", green: "g",
  cyan: "c", light_blue: "b", blue: "B", purple: "p",
  magenta: "m", pink: "P", brown: "n"
};
function colorMark(c) { return MARKS[c] || "?"; }

// Editing state: the last player who started editing a painting.
let editor = null;

// Start editing a painting: pixels are edited through chat commands so the
// script can save after every change and the player sees a live ASCII preview.
export function openDrawMenu(player, artId) {
  const pixels = canvasStore.loadArt(artId);
  editor = { playerId: player.id, artId, pixels };
  player.sendMessage(
    "Editing painting " + artId + " (" + GRID + "x" + GRID + ")." +
    " Set a pixel with: /scriptevent mcpaint:px <row> <col> <color>" +
    " Colors: " + PALETTE.join(", ")
  );
  showStatus(player);
}

function showStatus(player) {
  if (!editor) return;
  const lines = [];
  for (let r = 0; r < GRID; r++) {
    lines.push(
      editor.pixels.slice(r * GRID, r * GRID + GRID).map(colorMark).join("")
    );
  }
  player.sendMessage("--- Painting " + editor.artId + " ---\n" + lines.join("\n") + "\n----------------");
}

// /scriptevent mcpaint:px row col color -> set one pixel, save, show the grid
system.afterEvents.scriptEventReceive.subscribe((ev) => {
  if (ev.id !== "mcpaint:px" || !editor) return;
  const player = ev.sourceEntity;
  if (!player || player.id !== editor.playerId) return;
  const parts = (ev.message || "").trim().split(/\s+/);
  if (parts.length !== 3) {
    player.sendMessage("Usage: /scriptevent mcpaint:px <row> <col> <color>");
    return;
  }
  const [rowS, colS, color] = parts;
  const row = parseInt(rowS, 10);
  const col = parseInt(colS, 10);
  if (isNaN(row) || isNaN(col) || row < 0 || row >= GRID || col < 0 || col >= GRID) {
    player.sendMessage("Row and col must be 0-" + (GRID - 1) + ".");
    return;
  }
  if (PALETTE.indexOf(color) < 0) {
    player.sendMessage("Unknown color: " + color + ". Colors: " + PALETTE.join(", "));
    return;
  }
  editor.pixels[row * GRID + col] = color;
  canvasStore.saveArt(editor.artId, editor.pixels);
  showStatus(player);
});

// Move a painting: the mover item stores the art id, the old painting is removed.
export function openMoveMenu(player, painting, item) {
  const artId = canvasStore.getArtId(painting);
  if (!artId) {
    player.sendMessage("This painting has no art data.");
    return;
  }
  canvasStore.writeItemArt(item, artId);
  const loc = painting.location;
  painting.dimension.spawnParticle("minecraft:critical_hit_emitter", loc);
  painting.remove();
  player.sendMessage(
    "Painting picked up. Look at a block face and use the Painting Mover again to hang it."
  );
}
