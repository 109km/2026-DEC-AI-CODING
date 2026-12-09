// Real-world iPod Classic (6th/7th Gen) dimensions in centimeters
export const DIMS = {
  // Outer body
  W: 6.18,
  H: 10.35,
  HW: 3.09,
  HH: 5.175,
  CORNER_R: 0.86,

  // Thickness profile (front +Z, back -Z)
  Z_FRONT: 0.525,
  Z_SEAM: 0.14,      // Aluminum-to-stainless parting seam (closer to front like real iPod Classic)
  Z_BACK: -0.525,

  // Perimeter anodized roll margin (flat front face transitions smoothly to side edge)
  FRONT_ROLL: 0.34,
  BACK_ROLL: 0.48,

  // Recessed screen assembly (upper half)
  SCREEN_CY: 2.635,
  SCREEN_OUTER_W: 5.34,
  SCREEN_OUTER_H: 4.04,
  SCREEN_OUTER_R: 0.16,
  LCD_W: 5.04,
  LCD_H: 3.78,       // Exact 4:3 (320x240)
  Z_LENS: 0.498,     // Cover glass sits slightly recessed inside machined aluminum bezel
  Z_MASK: 0.482,     // Black print mask directly behind glass
  Z_LCD: 0.448,      // Active RGB LCD plane behind glass for real optical parallax

  // Click Wheel & concave center button (lower half)
  WHEEL_CY: -2.31,
  WHEEL_RECESS_R: 2.085,
  WHEEL_OUTER_R: 2.062,
  WHEEL_INNER_R: 0.742,
  CENTER_R: 0.722,
  Z_WHEEL: 0.506,
  Z_CENTER_RIM: 0.508,
  CENTER_DISH: 0.052, // Subtle concave dish on the center button

  // Top edge hardware (y = +HH)
  HOLD_X: -1.62,
  HOLD_W: 0.86,
  HOLD_D: 0.24,
  JACK_X: 1.74,
  JACK_R: 0.175,

  // Bottom edge hardware (y = -HH)
  DOCK_W: 2.12,
  DOCK_D: 0.27,
} as const;
