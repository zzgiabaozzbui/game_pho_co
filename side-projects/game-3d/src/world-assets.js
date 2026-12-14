import * as THREE from 'three';

/**
 * High-Detail Architectural & Environmental Builders for "Phố ký ức — Hanoi Old Quarter"
 * Replaces primitive boxes/cones with multi-tiered Vietnamese heritage silhouettes,
 * Dong Xuan Market 5-arch facade, articulated Non La traveler avatar, and soft ambient motes.
 */

export function buildHeritageMonuments({ scene, own, material, project, elevationAt, mapData, withinBounds, isWaterBlocked, buildingPolygons }) {
  const weatheredLimeMat = material('#cfc0a2', { roughness: 0.85, metalness: 0.03 });
  const mossyBaseMat = material('#787562', { roughness: 0.94, metalness: 0.02 });
  const imperialBrickMat = material('#8f462e', { roughness: 0.86, metalness: 0.04 });
  const tileRoofMat = material('#7e2e1d', { roughness: 0.72, metalness: 0.06 });
  const darkTimberMat = material('#362013', { roughness: 0.78, metalness: 0.08 });
  const redLacquerMat = material('#a82318', { roughness: 0.45, metalness: 0.14, emissive: '#2b0603', emissiveIntensity: 0.1 });
  const goldTrimMat = material('#dfa848', { roughness: 0.32, metalness: 0.72, emissive: '#593808', emissiveIntensity: 0.18 });
  const ochreWallMat = material('#d1a358', { roughness: 0.8, metalness: 0.04 });

  // Helper: pitched curved hip roof with upturned eaves & ridge crest (mái đao truyền thống)
  function addCurvedRoof(group, w, d, y, h = 0.85, mat = tileRoofMat) {
    const eavePlate = new THREE.Mesh(own(new THREE.BoxGeometry(w, h * 0.22, d)), mat);
    eavePlate.position.y = y - h * 0.28;
    eavePlate.castShadow = true;
    eavePlate.receiveShadow = true;
    group.add(eavePlate);

    // 4-sided pitched hip roof frustum rotated 45 deg and scaled to rectangle (w x d)
    const hipGeom = new THREE.CylinderGeometry(0.45, 0.72, h * 0.95, 4, 1);
    hipGeom.rotateY(Math.PI / 4);
    const hip = new THREE.Mesh(own(hipGeom), mat);
    hip.scale.set(w * 0.96, 1, d * 0.96);
    hip.position.y = y + h * 0.15;
    hip.castShadow = true;
    hip.receiveShadow = true;
    group.add(hip);

    // Traditional roof ridge beam (bờ nóc)
    const ridge = new THREE.Mesh(own(new THREE.BoxGeometry(w * 0.56, h * 0.18, 0.26)), darkTimberMat);
    ridge.position.y = y + h * 0.65;
    group.add(ridge);

    // Upturned corner ridge finials (đầu đao)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const finial = new THREE.Mesh(own(new THREE.ConeGeometry(0.28, 0.78, 4)), goldTrimMat);
        finial.position.set(sx * (w / 2 - 0.12), y + 0.08, sz * (d / 2 - 0.12));
        finial.rotation.z = -sx * 0.42;
        finial.rotation.x = sz * 0.42;
        group.add(finial);
      }
    }
  }

  // 1. Tháp Rùa (Turtle Tower, way/178995269) — 3-tier Gothic-Vietnamese heritage tower on Turtle Island
  {
    const thapRuaPos = project([105.85233, 21.02788]);
    const trY = elevationAt(thapRuaPos) + 0.15;
    const trGroup = new THREE.Group();
    trGroup.position.set(thapRuaPos.x, trY, thapRuaPos.z);

    // Deep-anchored grassy stone islet plinth rising cleanly out of the lake
    const isletPlinth = new THREE.Mesh(own(new THREE.CylinderGeometry(8.5, 10.6, 2.2, 24)), mossyBaseMat);
    isletPlinth.position.y = -0.35;
    isletPlinth.receiveShadow = true;
    trGroup.add(isletPlinth);

    const tiers = [
      [6.8, 3.2, 4.6, 2.3],
      [5.2, 2.7, 3.5, 5.4],
      [3.6, 2.2, 2.4, 8.0],
    ];
    tiers.forEach(([w, h, d, y], idx) => {
      const body = new THREE.Mesh(own(new THREE.BoxGeometry(w, h, d)), weatheredLimeMat);
      body.position.y = y;
      body.castShadow = true;
      body.receiveShadow = true;
      trGroup.add(body);
      // Dark arched window recesses along front/back
      const archCount = idx === 0 ? 3 : 2;
      for (let a = 0; a < archCount; a++) {
        const ax = (a - (archCount - 1) / 2) * (w / (archCount + 0.4));
        const arch = new THREE.Mesh(own(new THREE.BoxGeometry(0.75, h * 0.58, d + 0.14)), darkTimberMat);
        arch.position.set(ax, y - 0.1, 0);
        trGroup.add(arch);
      }
      addCurvedRoof(trGroup, w + 1.1, d + 1.1, y + h / 2 + 0.22, 0.44);
    });
    const spire = new THREE.Mesh(own(new THREE.ConeGeometry(0.65, 1.9, 8)), goldTrimMat);
    spire.position.y = 10.2;
    trGroup.add(spire);
    scene.add(trGroup);
  }

  // 2. Đền Ngọc Sơn & Tháp Bút (way/178995262) + Cầu Thê Húc (way/9566542)
  {
    const ngocSonPos = project([105.85258, 21.03076]);
    const nsY = elevationAt(ngocSonPos) + 0.15;
    const nsGroup = new THREE.Group();
    nsGroup.position.set(ngocSonPos.x, nsY, ngocSonPos.z);

    // Deep-anchored stone courtyard terrace
    const terrace = new THREE.Mesh(own(new THREE.BoxGeometry(15.6, 2.0, 13.6)), mossyBaseMat);
    terrace.position.y = -0.35;
    terrace.receiveShadow = true;
    nsGroup.add(terrace);

    // Sanctuary Hall (Đình Trấn Ba + Chính Điện)
    const hall = new THREE.Mesh(own(new THREE.BoxGeometry(11.5, 4.6, 8.8)), ochreWallMat);
    hall.position.y = 2.9;
    hall.castShadow = true;
    hall.receiveShadow = true;
    nsGroup.add(hall);

    // Red-lacquer colonnade pillars
    for (let px = -4.8; px <= 4.8; px += 2.4) {
      const col = new THREE.Mesh(own(new THREE.CylinderGeometry(0.24, 0.26, 4.6, 10)), redLacquerMat);
      col.position.set(px, 2.9, 4.55);
      col.castShadow = true;
      nsGroup.add(col);
    }

    // Double-tiered traditional hip roof
    addCurvedRoof(nsGroup, 13.4, 10.6, 5.5, 0.65);
    const upperTier = new THREE.Mesh(own(new THREE.BoxGeometry(8.2, 1.8, 6.2)), redLacquerMat);
    upperTier.position.y = 6.6;
    nsGroup.add(upperTier);
    addCurvedRoof(nsGroup, 10.2, 8.0, 7.7, 0.6);

    // Tháp Bút (Pen Tower) on the eastern approach
    const penTower = new THREE.Group();
    penTower.position.set(16, 0, 8);
    for (let t = 0; t < 5; t++) {
      const s = 2.4 - t * 0.32;
      const block = new THREE.Mesh(own(new THREE.BoxGeometry(s, 1.65, s)), mossyBaseMat);
      block.position.y = 0.85 + t * 1.65;
      block.castShadow = true;
      penTower.add(block);
    }
    const brushTip = new THREE.Mesh(own(new THREE.ConeGeometry(0.55, 2.1, 8)), goldTrimMat);
    brushTip.position.y = 9.8;
    penTower.add(brushTip);
    nsGroup.add(penTower);
    scene.add(nsGroup);

    // Cầu Thê Húc (Morning Sunlight Bridge) — arched vermilion deck, bents & railings
    const theHucRoad = (mapData.roads || []).find(r => r.id === 9566542);
    if (theHucRoad && theHucRoad.coordinates?.length >= 2) {
      const thPts = theHucRoad.coordinates.map(project);
      const segments = 12;
      let prevPt = null;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const idx = Math.min(thPts.length - 2, Math.floor(t * (thPts.length - 1)));
        const f = t * (thPts.length - 1) - idx;
        const px = thPts[idx].x + (thPts[idx + 1].x - thPts[idx].x) * f;
        const pz = thPts[idx].z + (thPts[idx + 1].z - thPts[idx].z) * f;
        const arch = Math.sin(t * Math.PI) * 1.85;
        const py = elevationAt({ x: px, z: pz }) + 0.8 + arch;

        for (const side of [-1.7, 1.7]) {
          // Wooden stilt pile into the lake
          const pile = new THREE.Mesh(own(new THREE.CylinderGeometry(0.16, 0.18, 2.8 + arch, 8)), redLacquerMat);
          pile.position.set(px, py - (1.4 + arch / 2), pz + side);
          scene.add(pile);
          // Balustrade post with golden finial cap
          const post = new THREE.Mesh(own(new THREE.BoxGeometry(0.28, 1.35, 0.28)), redLacquerMat);
          post.position.set(px, py + 0.65, pz + side);
          scene.add(post);
          const cap = new THREE.Mesh(own(new THREE.SphereGeometry(0.2, 8, 8)), goldTrimMat);
          cap.position.set(px, py + 1.4, pz + side);
          scene.add(cap);
        }
        if (prevPt) {
          const dx = px - prevPt.x, dz = pz - prevPt.z, dy = py - prevPt.y;
          const spanLen = Math.hypot(dx, dz, dy);
          for (const side of [-1.7, 1.7]) {
            const rail = new THREE.Mesh(own(new THREE.BoxGeometry(0.16, 0.18, spanLen + 0.15)), redLacquerMat);
            rail.position.set((px + prevPt.x) / 2, (py + prevPt.y) / 2 + 1.05, (pz + prevPt.z) / 2 + side);
            rail.lookAt(px, py + 1.05, pz + side);
            scene.add(rail);
          }
        }
        prevPt = { x: px, y: py, z: pz };
      }
    }
  }

  // 3. Ô Quan Chưởng (Old East Citadel Gate, way/700627452) — 3-arch brick gate + watchtower
  {
    const oqcPos = project([105.85311, 21.03651]);
    const oqcY = elevationAt(oqcPos) + 0.15;
    const oqcGroup = new THREE.Group();
    oqcGroup.position.set(oqcPos.x, oqcY, oqcPos.z);

    // Main citadel bastion wall with 3 dark archways
    const gateWall = new THREE.Mesh(own(new THREE.BoxGeometry(13.5, 5.6, 5.8)), weatheredLimeMat);
    gateWall.position.y = 2.8;
    gateWall.castShadow = true;
    gateWall.receiveShadow = true;
    oqcGroup.add(gateWall);

    const parapet = new THREE.Mesh(own(new THREE.BoxGeometry(14.1, 0.75, 6.3)), imperialBrickMat);
    parapet.position.y = 5.85;
    oqcGroup.add(parapet);

    [-4.2, 0, 4.2].forEach((ax, idx) => {
      const archW = idx === 1 ? 2.8 : 2.0;
      const archH = idx === 1 ? 3.8 : 3.0;
      const tunnel = new THREE.Mesh(own(new THREE.BoxGeometry(archW, archH, 6.0)), darkTimberMat);
      tunnel.position.set(ax, archH / 2, 0);
      oqcGroup.add(tunnel);
    });

    // Upper gazebo watchtower (Vọng lâu)
    const watchtower = new THREE.Mesh(own(new THREE.BoxGeometry(6.2, 3.2, 4.4)), ochreWallMat);
    watchtower.position.y = 7.6;
    watchtower.castShadow = true;
    oqcGroup.add(watchtower);
    addCurvedRoof(oqcGroup, 7.8, 5.8, 9.45, 0.55);
    addCurvedRoof(oqcGroup, 5.8, 4.4, 10.45, 0.48);
    scene.add(oqcGroup);
  }

  // 4. Chợ Đồng Xuân (Dong Xuan Market iconic 5-triangular-gable facade)
  {
    const dxPos = project([105.84965, 21.03815]);
    if (withinBounds(dxPos)) {
      const dxY = elevationAt(dxPos) + 0.15;
      const dxGroup = new THREE.Group();
      dxGroup.position.set(dxPos.x, dxY, dxPos.z);
      for (let g = -2; g <= 2; g++) {
        const gx = g * 5.4;
        const bay = new THREE.Mesh(own(new THREE.BoxGeometry(5.0, 7.2, 3.2)), ochreWallMat);
        bay.position.set(gx, 3.6, 0);
        bay.castShadow = true;
        dxGroup.add(bay);
        const pediment = new THREE.Mesh(own(new THREE.ConeGeometry(3.5, 2.8, 4)), ochreWallMat);
        pediment.rotation.y = Math.PI / 4;
        pediment.position.set(gx, 8.6, 0);
        dxGroup.add(pediment);
        const archDoor = new THREE.Mesh(own(new THREE.BoxGeometry(2.6, 4.2, 3.4)), darkTimberMat);
        archDoor.position.set(gx, 2.1, 0);
        dxGroup.add(archDoor);
      }
      scene.add(dxGroup);
    }
  }

  // 5. Lush Street & Lakeside Trees + Vintage Hanoi Streetlamps (InstancedMesh)
  {
    const lowerCrownMatrices = [], upperCrownMatrices = [], trunkMatrices = [];
    const poleMatrices = [], lampMatrices = [];
    const dummy = new THREE.Object3D();

    // Plant dense weeping trees around Hoan Kiem Lake perimeter + major Old Quarter streets
    const hoanKiemWater = (mapData.water || []).find(w => w.id === 'relation/198437') || (mapData.water || [])[0];
    if (hoanKiemWater?.coordinates?.length) {
      const ring = hoanKiemWater.coordinates.map(project);
      for (let i = 0; i < ring.length; i += 3) {
        const pt = ring[i];
        const tx = pt.x, tz = pt.z;
        if (!withinBounds({ x: tx, z: tz })) continue;
        const ty = elevationAt({ x: tx, z: tz });
        dummy.position.set(tx, ty + 2.0, tz);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.set(0.55, 4.0, 0.55);
        dummy.updateMatrix();
        trunkMatrices.push(dummy.matrix.clone());

        const s = 3.1 + (i % 4) * 0.45;
        dummy.position.set(tx, ty + 4.8, tz);
        dummy.scale.set(s, s * 0.78, s);
        dummy.updateMatrix();
        lowerCrownMatrices.push(dummy.matrix.clone());

        dummy.position.set(tx + 0.4, ty + 6.5, tz - 0.3);
        dummy.scale.set(s * 0.72, s * 0.65, s * 0.72);
        dummy.updateMatrix();
        upperCrownMatrices.push(dummy.matrix.clone());
      }
    }

    for (const [rIdx, road] of (mapData.roads || []).entries()) {
      if (!['primary', 'secondary', 'tertiary', 'pedestrian', 'residential'].includes(road.highway) || rIdx % 3 !== 0) continue;
      const pts = (road.coordinates || []).map(project);
      if (pts.length < 2) continue;
      const mid = pts[Math.floor(pts.length / 2)];
      const tx = mid.x + 5.2, tz = mid.z + 5.2;
      if (!withinBounds({ x: tx, z: tz }) || isWaterBlocked({ x: tx, z: tz }) || buildingPolygons.some(b => tx > b.minX - 2 && tx < b.maxX + 2 && tz > b.minZ - 2 && tz < b.maxZ + 2)) continue;
      const ty = elevationAt({ x: tx, z: tz });

      if (trunkMatrices.length < 340) {
        dummy.position.set(tx, ty + 1.9, tz);
        dummy.rotation.set(0, rIdx * 0.5, 0);
        dummy.scale.set(0.48, 3.8, 0.48);
        dummy.updateMatrix();
        trunkMatrices.push(dummy.matrix.clone());

        const s = 2.5 + (rIdx % 4) * 0.42;
        dummy.position.set(tx, ty + 4.5, tz);
        dummy.scale.set(s, s * 0.82, s);
        dummy.updateMatrix();
        lowerCrownMatrices.push(dummy.matrix.clone());

        dummy.position.set(tx - 0.35, ty + 6.0, tz + 0.25);
        dummy.scale.set(s * 0.68, s * 0.62, s * 0.68);
        dummy.updateMatrix();
        upperCrownMatrices.push(dummy.matrix.clone());
      }

      // Vintage cast-iron streetlamp every second tree site
      if (rIdx % 6 === 0 && poleMatrices.length < 180) {
        const lx = mid.x - 4.4, lz = mid.z - 4.4;
        if (withinBounds({ x: lx, z: lz }) && !isWaterBlocked({ x: lx, z: lz })) {
          const ly = elevationAt({ x: lx, z: lz });
          dummy.position.set(lx, ly + 2.6, lz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.16, 5.2, 0.16);
          dummy.updateMatrix();
          poleMatrices.push(dummy.matrix.clone());

          dummy.position.set(lx, ly + 5.35, lz);
          dummy.scale.set(0.55, 0.65, 0.55);
          dummy.updateMatrix();
          lampMatrices.push(dummy.matrix.clone());
        }
      }
    }

    if (trunkMatrices.length) {
      const trunks = new THREE.InstancedMesh(own(new THREE.CylinderGeometry(0.36, 0.56, 1, 8)), material('#4a3525', { roughness: 0.92 }), trunkMatrices.length);
      const lowerCrowns = new THREE.InstancedMesh(own(new THREE.IcosahedronGeometry(1, 2)), material('#335938', { roughness: 0.86 }), lowerCrownMatrices.length);
      const upperCrowns = new THREE.InstancedMesh(own(new THREE.IcosahedronGeometry(1, 2)), material('#4a7243', { roughness: 0.82 }), upperCrownMatrices.length);
      trunkMatrices.forEach((m, i) => trunks.setMatrixAt(i, m));
      lowerCrownMatrices.forEach((m, i) => lowerCrowns.setMatrixAt(i, m));
      upperCrownMatrices.forEach((m, i) => upperCrowns.setMatrixAt(i, m));
      trunks.computeBoundingSphere();
      lowerCrowns.computeBoundingSphere();
      upperCrowns.computeBoundingSphere();
      lowerCrowns.castShadow = true;
      upperCrowns.castShadow = true;
      scene.add(trunks, lowerCrowns, upperCrowns);
      own(trunks); own(lowerCrowns); own(upperCrowns);
    }

    if (poleMatrices.length) {
      const poles = new THREE.InstancedMesh(own(new THREE.CylinderGeometry(0.4, 0.65, 1, 8)), material('#1e2d29', { roughness: 0.48, metalness: 0.6 }), poleMatrices.length);
      const lamps = new THREE.InstancedMesh(own(new THREE.SphereGeometry(0.75, 10, 8)), material('#ffe49c', { emissive: '#e8962e', emissiveIntensity: 0.95, roughness: 0.25 }), lampMatrices.length);
      poleMatrices.forEach((m, i) => poles.setMatrixAt(i, m));
      lampMatrices.forEach((m, i) => lamps.setMatrixAt(i, m));
      poles.computeBoundingSphere();
      lamps.computeBoundingSphere();
      scene.add(poles, lamps);
      own(poles); own(lamps);
    }
  }
}

/**
 * Builds the Stylized Vietnamese Cultural Traveler Avatar (Nón lá, Áo dài / tunic, satchel & handheld lantern)
 */
export function buildTravelerAvatar({ scene, start, elevationAt, own, material }) {
  const avatar = new THREE.Group();
  avatar.position.set(start.x, elevationAt(start) + 0.15, start.z);
  scene.add(avatar);

  const bodyRig = new THREE.Group();
  avatar.add(bodyRig);

  const tunicMat = material('#c88228', { roughness: 0.68, metalness: 0.05 });
  const sashMat = material('#8f281a', { roughness: 0.6, metalness: 0.08 });
  const trousersMat = material('#1a3a35', { roughness: 0.78 });
  const skinMat = material('#d4a373', { roughness: 0.68 });
  const nonLaMat = material('#dec896', { roughness: 0.78, metalness: 0.02 });
  const leatherMat = material('#4f301b', { roughness: 0.62, metalness: 0.12 });
  const glowMat = material('#ffd278', { emissive: '#e0821d', emissiveIntensity: 0.75, roughness: 0.3 });

  // Torso & flared Ao Dai / tunic skirt
  const torso = new THREE.Mesh(own(new THREE.CylinderGeometry(0.48, 0.62, 1.65, 12)), tunicMat);
  torso.position.y = 2.25;
  torso.castShadow = true;
  bodyRig.add(torso);

  // Waist sash
  const sash = new THREE.Mesh(own(new THREE.CylinderGeometry(0.53, 0.55, 0.26, 12)), sashMat);
  sash.position.y = 1.95;
  bodyRig.add(sash);

  // Leather journal satchel on back
  const pack = new THREE.Mesh(own(new THREE.BoxGeometry(0.82, 1.05, 0.42)), leatherMat);
  pack.position.set(0, 2.35, -0.52);
  pack.castShadow = true;
  bodyRig.add(pack);

  // Head & dark hair bun
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 3.55, 0);
  const head = new THREE.Mesh(own(new THREE.SphereGeometry(0.52, 16, 12)), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Iconic Vietnamese Conical Hat (Nón lá) with concentric bamboo rim rings
  const nonLa = new THREE.Mesh(own(new THREE.ConeGeometry(1.38, 0.72, 28)), nonLaMat);
  nonLa.position.set(0, 0.52, 0);
  nonLa.castShadow = true;
  headGroup.add(nonLa);
  const rimRing = new THREE.Mesh(own(new THREE.TorusGeometry(1.35, 0.04, 8, 28)), leatherMat);
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.set(0, 0.18, 0);
  headGroup.add(rimRing);
  bodyRig.add(headGroup);

  // Articulated limbs (pivoted at hip/shoulder for natural stride)
  function makeLimb(geom, mat, px, py, pz) {
    const pivot = new THREE.Group();
    pivot.position.set(px, py, pz);
    const mesh = new THREE.Mesh(own(geom), mat);
    mesh.position.y = -0.55;
    mesh.castShadow = true;
    pivot.add(mesh);
    bodyRig.add(pivot);
    return pivot;
  }

  const leftLeg = makeLimb(new THREE.CapsuleGeometry(0.19, 0.85, 6, 10), trousersMat, -0.28, 1.42, 0);
  const rightLeg = makeLimb(new THREE.CapsuleGeometry(0.19, 0.85, 6, 10), trousersMat, 0.28, 1.42, 0);
  const leftArm = makeLimb(new THREE.CapsuleGeometry(0.14, 0.78, 6, 10), tunicMat, -0.72, 2.85, 0);
  const rightArm = makeLimb(new THREE.CapsuleGeometry(0.14, 0.78, 6, 10), tunicMat, 0.72, 2.85, 0);

  // Small warm lantern suspended from right hand + subtle local fill light
  const handLantern = new THREE.Mesh(own(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 8)), glowMat);
  handLantern.position.set(0, -1.05, 0.22);
  rightArm.add(handLantern);

  const avatarLight = new THREE.PointLight('#ffb85c', 0.9, 18, 1.8);
  avatarLight.position.set(0, 3.4, 1.0);
  avatar.add(avatarLight);

  return { avatar, bodyRig, headGroup, leftLeg, rightLeg, leftArm, rightArm, avatarLight };
}

/**
 * Soft Circular Firefly & Golden Dust Motes drifting gently around the Old Quarter
 */
export function createAtmosphereParticles({ scene, own, mapCenter, particleTexture }) {
  const count = 160;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = mapCenter.x + (Math.sin(i * 12.9898) * 160);
    positions[i * 3 + 1] = 2.5 + (i % 16) * 0.95;
    positions[i * 3 + 2] = mapCenter.z + (Math.cos(i * 78.233) * 160);
    phases[i] = i * 0.37;
  }
  const geom = own(new THREE.BufferGeometry());
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = own(new THREE.PointsMaterial({
    color: '#ffe5a3',
    map: particleTexture || null,
    size: 1.85,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.58,
    alphaTest: 0.02,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  const points = new THREE.Points(geom, mat);
  points.frustumCulled = false;
  scene.add(points);

  return {
    points,
    update(center, elapsed, reduceMotion) {
      if (reduceMotion) return;
      const posAttr = geom.attributes.position;
      for (let i = 0; i < count; i++) {
        const angle = phases[i] + elapsed * 0.14;
        const radius = 12 + (i % 24) * 4.2;
        posAttr.setXYZ(
          i,
          center.x + Math.cos(angle + i) * radius,
          center.y + 1.8 + ((i * 0.42 + elapsed * 0.65) % 14),
          center.z + Math.sin(angle * 0.8 + i) * radius
        );
      }
      posAttr.needsUpdate = true;
    },
  };
}
