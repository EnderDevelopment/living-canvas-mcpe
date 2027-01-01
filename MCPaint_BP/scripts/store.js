import { world, ItemStack } from "@minecraft/server";

// Dynamic properties based storage for drawn paintings.
// Each canvas item carries its art id; each painting entity carries the same id.
const ART_ID_TAG = "mcpaint:art";
const ART_DATA_PREFIX = "mcpaint_art_";
export const GRID = 8; // 8x8 pixel grid, colors from a fixed palette

export const PALETTE = [
  "white", "light_gray", "gray", "black",
  "red", "orange", "yellow", "lime", "green",
  "cyan", "light_blue", "blue", "purple", "magenta", "pink", "brown"
];

let nextId = 1;

function newArtId() {
  const id = nextId;
  nextId += 1;
  return "art_" + id + "_" + Math.floor(Math.random() * 100000);
}

export const canvasStore = {
  init() {
    const id = world.getDynamicProperty("mcpaint:next_id");
    if (typeof id === "number") nextId = id;
  },

  saveCounter() {
    world.setDynamicProperty("mcpaint:next_id", nextId);
  },

  newArt() {
    const id = newArtId();
    this.saveArt(id, new Array(GRID * GRID).fill("white"));
    this.saveCounter();
    return id;
  },

  saveArt(id, pixels) {
    world.setDynamicProperty(ART_DATA_PREFIX + id, JSON.stringify(pixels));
  },

  loadArt(id) {
    const raw = world.getDynamicProperty(ART_DATA_PREFIX + id);
    if (!raw) return new Array(GRID * GRID).fill("white");
    return JSON.parse(raw);
  },

  // Entity <-> art id helpers
  getArtId(entity) {
    const raw = entity.getDynamicProperty(ART_ID_TAG);
    return typeof raw === "string" ? raw : "blank";
  },
  setArtId(entity, id) {
    entity.setDynamicProperty(ART_ID_TAG, id);
  },

  // Item <-> art id helpers via item lore (items have no dynamic properties)
  readItemArt(item) {
    const lore = item.getLore();
    const line = lore.find((l) => l.startsWith("Art: "));
    return line ? line.slice(5) : null;
  },
  writeItemArt(item, id) {
    const lore = item.getLore().filter((l) => !l.startsWith("Art: "));
    lore.push("Art: " + id);
    item.setLore(lore);
    return item;
  },

  // Pick a painting up as a canvas item
  pickupAsItem(painting, location, dimension) {
    const artId = this.getArtId(painting);
    painting.remove();
    const drop = dimension.spawnItem(new ItemStack("mcpaint:canvas", 1), location);
    this.writeItemArt(drop, artId);
    return drop;
  }
};
