/* Joins still scenery that shares a material into one mesh, so phones draw far fewer objects.
   Animated pieces (marked userData.anim) keep their own transform. Produced by Jack Orville Rose Jr. */
export function mergeScenery(THREE, scene, from) {
  scene.updateMatrixWorld(true);
  const buckets = new Map();
  const walk = (o, anchor) => {
    if (o.userData.keep) return;
    if (o.userData.anim) anchor = o;
    for (const c of [...o.children]) walk(c, anchor);
    const m = o.material;
    if (!o.isMesh || o.isInstancedMesh || o.userData.anim || o.children.length || !o.visible || Array.isArray(m) || m.transparent) return;
    const key = anchor.uuid + m.uuid + +o.castShadow + +o.receiveShadow;
    (buckets.get(key) || buckets.set(key, { anchor, m, list: [] }).get(key)).list.push(o);
  };
  for (const c of scene.children.slice(from)) walk(c, scene);
  const inv = new THREE.Matrix4(), rel = new THREE.Matrix4();
  for (const { anchor, m, list } of buckets.values()) {
    if (list.length < 2) continue;
    inv.copy(anchor.matrixWorld).invert();
    const parts = list.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(rel.multiplyMatrices(inv, o.matrixWorld)); return g; });
    const out = new THREE.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      if (!parts.every(g => g.attributes[name])) continue;
      const all = new Float32Array(parts.reduce((n, g) => n + g.attributes.position.count * size, 0));
      let at = 0; for (const g of parts) { all.set(g.attributes[name].array, at); at += g.attributes.position.count * size; }
      out.setAttribute(name, new THREE.BufferAttribute(all, size));
    }
    const mesh = new THREE.Mesh(out, m); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = list[0].receiveShadow;
    for (const o of list) o.parent.remove(o);
    anchor.add(mesh); parts.forEach(g => g.dispose());
  }
}
