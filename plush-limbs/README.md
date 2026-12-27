# Plush limbs, group 1 of 30

Rigged plush hands, feet and other parts for 11 animals. Every toe, finger, claw and pad has its own joint.

| Animal | Parts |
| --- | --- |
| Lion | Front paw (left and right), Back paw (left and right) |
| Tiger | Front paw (left and right), Back paw (left and right) |
| Cheetah | Front paw (left and right), Back paw (left and right) |
| Snow leopard | Front paw (left and right), Back paw (left and right) |
| House cat | Front paw (left and right), Back paw (left and right) |
| Sphynx cat | Front paw (left and right), Back paw (left and right) |
| Pug | Front paw (left and right), Back paw (left and right) |
| Dachshund | Front paw (left and right), Back paw (left and right) |
| Golden retriever | Front paw (left and right), Back paw (left and right) |
| Chihuahua | Front paw (left and right), Back paw (left and right) |
| Gray wolf | Front paw (left and right), Back paw (left and right) |

## What is here

| Folder or file | Use |
| --- | --- |
| `index.html` | Builder: pick, pose, recolor and save. Open it from a web server or GitHub Pages |
| `glb/` | Rigged models with Wiggle, Curl and Splay animations |
| `obj.zip` | The same models as OBJ, in the rest pose, with vertex colors |
| `jpg/` | A picture of every part |
| `plush-kit.js` | One script for HTML games that use three.js |
| `godot/` | Fur shader and `plush_limb.gd` for Godot 4 (tested in 4.5) |
| `textures/` | Tiling 4K fur color and normal maps |
| `scripts/` | The Python that makes all 326 animals. Start with `make.py` |

## HTML games

```html
<script src="plush-limbs/plush-kit.js"></script>
<script>
  const kit = PlushKit(THREE);
  kit.load('plush-limbs/glb/lion_front_L.glb', { fur: 16 }).then(limb => {
    scene.add(limb.group);
    console.log(Object.keys(limb.groups));   // names you can move
    limb.play('Wiggle');
    // every frame: limb.update(seconds)
  });
</script>
```

`limb.toe(name, { curl: 40, spread: 10 })` moves a whole toe. `limb.joint(bone, { curl, spread, twist })` moves one joint. Lower `fur` (0 to 24) for speed.

## Godot

Copy `glb/` and `godot/` into your project. Add a Node3D, attach `plush_limb.gd`, and drop a `.glb` on **Model**.

## Joining limbs to a body

+Y is up and toes point to +Z. Each file stores a `socket` point where the limb meets a body: `limb.socket` in `plush-kit.js`.
