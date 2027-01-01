import { world, system, ItemStack } from "@minecraft/server";
import { canvasStore } from "./store.js";
import { useCanvas, useBrush, useMover } from "./handlers.js";

const USE = {
  "mcpaint:use_canvas": useCanvas,
  "mcpaint:use_brush": useBrush,
  "mcpaint:use_mover": useMover
};

world.beforeEvents.startItemUse.subscribe((ev) => {
  const item = ev.itemStack;
  if (!item) return;
  const key = Object.keys(USE).find((k) => item.hasComponent(k));
  if (!key) return;
  const player = ev.source;
  system.run(() => USE[key](player, item));
});

// Hit a painting to pick it up (with its art) unless holding the mover
world.afterEvents.entityHitEntity.subscribe((ev) => {
  const { damagingEntity: player, hitEntity: target } = ev;
  if (target.typeId !== "mcpaint:painting") return;
  system.run(() => {
    if (target.isValid) return; // already picked up by mover in the same tick
    const artId = canvasStore.getArtId(target);
    const loc = target.location;
    target.remove();
    const drop = player.dimension.spawnItem(new ItemStack("mcpaint:canvas", 1), loc);
    canvasStore.writeItemArt(drop, artId);
  });
});

canvasStore.init();
