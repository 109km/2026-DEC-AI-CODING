import { Group, Mesh, Object3D } from 'three';
import { DIMS } from './dims';
import {
  buildBackShell,
  buildCenterButton,
  buildClickWheel,
  buildFrontShell,
  buildGlassLens,
  buildHardwareDetails,
  buildLcdPlane,
  buildScreenMask,
} from './geometry';
import type { LcdScreen } from './lcd';
import type { MaterialRig } from './materials';

export class IpodDevice {
  readonly root = new Group();
  readonly frontMesh: Mesh;
  readonly backMesh: Mesh;
  readonly wheelMesh: Mesh;
  readonly centerMesh: Mesh;
  readonly lensMesh: Mesh;
  readonly lcdMesh: Mesh;
  readonly wheelPivot = new Object3D();
  readonly centerPivot = new Object3D();

  constructor(materials: MaterialRig, lcd: LcdScreen) {
    // 1. Anodized aluminum front shell
    this.frontMesh = new Mesh(buildFrontShell(), materials.front);
    this.frontMesh.name = 'front-shell';
    this.root.add(this.frontMesh);

    // 2. Mirror-polished stainless steel back shell
    this.backMesh = new Mesh(buildBackShell(), materials.back);
    this.backMesh.name = 'back-shell';
    this.root.add(this.backMesh);

    // 3. Recessed screen assembly: LCD plane -> Black Mask -> Optical Glass Lens
    this.lcdMesh = new Mesh(buildLcdPlane(), lcd.material);
    this.lcdMesh.name = 'lcd-screen';
    this.lcdMesh.renderOrder = 2;
    this.root.add(this.lcdMesh);

    const maskMesh = new Mesh(buildScreenMask(), materials.mask);
    maskMesh.name = 'screen-mask';
    maskMesh.renderOrder = 4;
    this.root.add(maskMesh);

    this.lensMesh = new Mesh(buildGlassLens(), materials.lens);
    this.lensMesh.name = 'glass-lens';
    this.lensMesh.renderOrder = 10;
    this.root.add(this.lensMesh);

    // 4. Matte Click Wheel mounted on a pivot at (0, WHEEL_CY, Z_WHEEL) for tactile tilt
    this.wheelPivot.position.set(0, DIMS.WHEEL_CY, DIMS.Z_WHEEL);
    this.wheelMesh = new Mesh(buildClickWheel(), materials.wheel);
    this.wheelMesh.name = 'click-wheel';
    this.wheelPivot.add(this.wheelMesh);
    this.root.add(this.wheelPivot);

    // 5. Concave anodized Center Select Button mounted on its own pivot for press depth
    this.centerPivot.position.set(0, DIMS.WHEEL_CY, DIMS.Z_CENTER_RIM);
    this.centerMesh = new Mesh(buildCenterButton(), materials.center);
    this.centerMesh.name = 'center-button';
    this.centerPivot.add(this.centerMesh);
    this.root.add(this.centerPivot);

    // 6. Top & bottom hardware details (Hold switch, 3.5mm jack, 30-pin dock, dark seam backplate)
    const hw = buildHardwareDetails();
    this.root.add(new Mesh(hw.wheelBackplate, materials.darkRecess));
    this.root.add(new Mesh(hw.holdSlot, materials.darkRecess));
    this.root.add(new Mesh(hw.holdKnob, materials.metalTrim));
    this.root.add(new Mesh(hw.holdOrange, materials.holdOrange));
    this.root.add(new Mesh(hw.jackRing, materials.metalTrim));
    this.root.add(new Mesh(hw.jackHole, materials.darkRecess));
    this.root.add(new Mesh(hw.dockSlot, materials.darkRecess));
    this.root.add(new Mesh(hw.dockTongue, materials.metalTrim));
  }

  applyRig(yaw: number, pitch: number, roll: number, wheelTiltX: number, wheelTiltY: number, centerPress: number) {
    this.root.rotation.set(pitch, yaw, roll, 'YXZ');
    this.wheelPivot.rotation.set(wheelTiltX, wheelTiltY, 0);
    this.wheelPivot.position.z = DIMS.Z_WHEEL - (Math.abs(wheelTiltX) + Math.abs(wheelTiltY)) * 0.12;
    this.centerPivot.position.z = DIMS.Z_CENTER_RIM - centerPress;
  }
}
