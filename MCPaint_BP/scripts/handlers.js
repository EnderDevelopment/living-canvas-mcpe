import { world, ItemStack } from "@minecraft/server";
import { canvasStore, GRID, PALETTE } from "./store.js";
import { openDrawMenu, openMoveMenu } from "./ui.js";

// Use canvas: hang a new painting on the block face the player is looking at
export function useCanvas(player, item) {
  const hit = player.getBlockFromViewDirection({ maxDistance: 5 });
  if (!hit) {
    player.sendMessage("Look at a block face to hang a canvas.");
    return;
  }
  const face = hit.face;
  const block = hit.block;
  if (!block || !face) return;
  const dir = FACE_DIRS[face] || { x: 0, z: 1 };
  const base = { x: block.location.x, y: block.location.y, z: block.location.z };
  const loc = { x: base.x + 0.5 + dir.x * 0.51, y: base.y + 0.5, z: base.z + 0.5 + dir.z * 0.51 };
  loc.x -= dir.x * 0.03;
  loc.z -= dir.z * 0.03;
  const artId = canvasStore.newArt();
  try {
    const painting = player.dimension.spawnEntity("mcpaint:painting", loc);
    canvasStore.setArtId(painting, artId);
    applyFacing(painting, dir);
    canvasStore.writeItemArt(item, artId); // link the held canvas to this art
    player.sendMessage("Canvas hung! Right-click it with the Brush to paint.");
  } catch {
    player.sendMessage("Could not hang the canvas there.");
  }
}

const FACE_DIRS = {
  north: { x: 0, z: 1 },
  south: { x: 0, z: -1 },
  west: { x: 1, z: 0 },
  east: { x: -1, z: 0 }
};

function applyFacing(painting, dir) {
  // Face the wall: paintings face away from the wall, so rotate to look outward
  const rot = Math.round((Math.atan2(-dir.x, dir.z) * 180) / Math.PI);
  painting.teleport(painting.location, { rotation: { x: 0, y: rot } });
}

// Use brush: open the pixel editor for the painting you look at
export function useBrush(player) {
  const hit = player.getEntitiesFromViewDirection({ maxDistance: 5 })
    .find((r) => r.entity?.typeId === "mcpaint:painting");
  if (!hit) {
    player.sendMessage("Look at a painting with the Brush to edit it.");
    return;
  }
  const painting = hit.entity;
  const artId = canvasStore.getArtId(painting);
  openDrawMenu(player, artId);
  player.sendMessage("Painting saved automatically after every pixel.");
}

// Use mover: pick up the painting you look at, or re-hang it
export function useMover(player, item) {
  const hit = player.getEntitiesFromViewDirection({ maxDistance: 5 })
    .find((r) => r.entity?.typeId === "mcpaint:painting");
  if (hit) {
    openMoveMenu(player, hit.entity, item);
    return;
  }
  // No painting in view: try to place from the mover if it holds art
  const artId = canvasStore.readItemArt(item);
  if (!artId) {
    player.sendMessage("Look at a painting to pick it up, or hold one with Art lore.");
    return;
  }
  const hitBlock = player.getBlockFromViewDirection({ maxDistance: 5 });
  if (!hitBlock || !hitBlock.face) {
    player.sendMessage("Look at a block face to hang it.");
    return;
  }
  const dir = FACE_DIRS[hitBlock.face] || { x: 0, z: 1 };
  const base = hitBlock.block.location;
  const loc = {
    x: base.x + 0.5 + dir.x * 0.48,
    y: base.y + 0.5,
    z: base.z + 0.5 + dir.z * 0.48
  };
  try {
    const painting = player.dimension.spawnEntity("mcpaint:painting", loc);
    canvasStore.setArtId(painting, artId);
    applyFacing(painting, dir);
    player.sendMessage("Painting moved!");
  } catch {
    player.sendMessage("Could not hang it there.");
  }
}
