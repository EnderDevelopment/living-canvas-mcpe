# Living Canvas (MC Paint Bedrock Edition)

Living Canvas is a Minecraft Bedrock Edition add-on that lets you draw secret pixel paintings and take them to life anywhere in your world: hang a blank canvas on any wall, paint it pixel by pixel with your own designs, and pick it up or move it while keeping your artwork intact. Draw an apple, a face, or a secret map, then carry it with you and hang it wherever you like — your paintings persist in the world and survive leaving and rejoining.

## Install
1. Open the `.mcaddon` file with Minecraft Bedrock Edition (double-click or tap it, or import it through Minecraft).
2. Create or edit a world and enable both the behavior pack (MCPaint_BP) and the resource pack (MCPaint_RP) under Add-Ons.
3. In the world settings, enable the "Beta APIs" experiment.
4. Start the world.

## Use
1. Craft a **MC Paint Canvas**: 4 paper + 3 sticks + 1 white wool (center) in a crafting table → 2 canvases.
2. Craft a **Paint Brush**: 1 feather over 1 stick.
3. Craft a **Painting Mover**: 1 iron ingot over 1 stick.
4. Hold the Canvas and use it while looking at a block face — a blank painting hangs on the wall.
5. Hold the Paint Brush and use it while looking at the painting to enter edit mode (8x8 pixel grid).
6. Paint pixel by pixel with the chat command:
   `/scriptevent mcpaint:px <row> <col> <color>`
   Rows and columns are 0–7. Colors: white, light_gray, gray, black, red, orange, yellow, lime, green, cyan, light_blue, blue, purple, magenta, pink, brown. Every change saves instantly and prints an ASCII preview of your painting.
7. Hold the Painting Mover and use it while looking at a painting to take it down — it keeps your drawing. Use the mover again while looking at a block face to hang it somewhere else. The mover is reusable infinitely.
8. Hitting a painting with any other item also drops it as a canvas that keeps its art.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/cb57dace-2006-4af1-a7c9-7f9e6f80d075?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=cb57dace-2006-4af1-a7c9-7f9e6f80d075
