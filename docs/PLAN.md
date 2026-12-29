# The plan

## The one idea: same blocks, different business
A business is the same blocks, put together well or badly. One set of 1,400 real 3D blocks lives behind the page. As the visitor scrolls, the same blocks become a face, a number, a messy heap (the visitor's own business), a rising city (scale), a network (AI), a globe with Dhaka lit (going global), a tree (sustainable business) and his signature (talk to me). Drag turns it. Tap breaks it and it heals. Nothing else on the page competes with this.

## Who it is for
Owners and CEOs. Nearly all arrive on a phone, often inside the Facebook or LinkedIn app. The page has one job: they send a WhatsApp message.

## Page order
1. Face: who he is, one button
2. Number: the record. Tapping a number builds it in blocks
3. Heap: "Which one sounds like your business?" A tap turns the heap into the right shape and names the service
4. City, network, globe, tree: the four services
5. Work, field notes, articles, film, roles, how it works, questions: calm white sections, no 3D world behind them
6. Signature: short form to WhatsApp or email

Articles live on their own pages under `/articles/`, each with a cover, a share picture and share buttons.

## Look
Pistachio #DDE8C4, Bottle #0C3A2D, Leaf #2E7D5B, Marigold #F2B134 (small highlights), Sky #CFE2EA, Mist #F3F6EC, White, Ink #12201A. One type family, Mona Sans.

## Speed budget
First screen under 275 KB, scripts under 74 KB. One instanced draw plus one shadow pass. Drawing stops when the world is covered or the tab is hidden. Resolution drops by itself on slow phones. The page still works at 320 px, in landscape, with reduced motion, without WebGL and without JavaScript.

## 3D contract (`src/world.js`)
    const w = World(canvas, {face, earth, flags, onlost(){}, onback(){}})   null when WebGL2 is missing
    w.layout({x, y, w, h})   where the shape sits, in CSS px
    w.pose(a, b, t)          scroll: between two shapes
    w.morph(name)            timed change after a tap
    w.preload()              Earth photo and flags, fetched before the globe is near
    w.number('14+')          what the number shape spells
    w.drag / release / tap / point / run / still
Shapes: face num city net globe tree heap sign. Add one with `World.shapes.name`.
