/** How the camera sits in a point cloud. Positions are meters in the cloud's own space, angles are radians. */
export type HeroView = {
  /** Point the camera orbits. */
  target: [number, number, number];
  /** Part of the cloud that must fit inside the video tile, whatever its shape. */
  frame: {width: number; height: number};
  /** Resting angle. */
  yaw: number;
  pitch: number;
  /** Vertical field of view, in degrees. */
  fov: number;
  pointSize: number;
  /**
   * Every point keeps one size on screen, whatever its distance. Needs a cloud whose alpha marks the figure (255)
   * and the background (0), so the figure can hide what is behind it.
   */
  evenPoints?: boolean;
  /** How far points wander while idle. */
  drift: number;
};

export type HeroCloud = {
  src: string;
  /** Replaces the cloud where 3D can't run. */
  still: string;
  /** The still at 40px wide, blurred up: it holds the picture's place while the cloud loads. */
  placeholder: string;
  view: HeroView;
};

/** Clouds the hero can show. `profile.intro.scene` in site.ts picks one. */
export const heroScenes = {
  /** Portrait in a hallway, made from a photo, so it only holds up near the front. */
  hallway: {
    src: '/scenes/hallway.glb',
    still: '/scenes/hallway.webp',
    placeholder:
      'data:image/webp;base64,UklGRqIBAABXRUJQVlA4WAoAAAAQAAAAJwAAFgAAQUxQSAgBAAARb6C4bSQ1tT/mPYiIgAysK0dFyD4gZ9vbtilb5NoW6OXU67nn7LYBqQkIMAMEPzJATGgD0hPYGiHZJuQMEf1XmLYNo+6eYlbATHOm2dP2+tq/MDNlQQJmo61aMWD+DRX/1JALmFh46p8bR14oCxFN0stepdeVspDQJE0bylLBJH6C8X5ttYgCFj/BpNFyAUDeUYoHDYMC5AJgxxUrvwqi4AV20ngPKuzJp6bloMIkHdr+LCmFDrCH+p0HS+wdQey+blYsRe9Cgh1XSilISs4l2G7jKDAj74DurnH06CM5J+mj8c49UiQXgMdx65Ac4YPh8bpmZb5Q806/zi42KqVYjuzC58/meQVWUDggdAAAAPAEAJ0BKigAFwA+rUibSaYkoqE1WAgAwBWJZwAAPo88YK+mVVYYidemgMdoZo7RAAD+8zsqWeYMZ4pvoE+oTkPuNsunkFljh0dEHAfyPYAZpcdLRzD4o6+4J+JTVcw3XM3tI5kritxikOblunK6X8gKAAAA',
    view: {
      target: [0.585, 1.5, 1.805],
      frame: {width: 0.95, height: 1.4},
      yaw: -0.07,
      pitch: 0.01,
      fov: 21.5,
      pointSize: 0.0055,
      evenPoints: true,
      drift: 0.0012,
    },
  },
  /** 3D scan of the neon sign. Turned to the left so the figure stands beside the neon face, not over it. */
  scan: {
    src: '/scenes/hero.glb',
    still: '/scenes/hero.webp',
    placeholder:
      'data:image/webp;base64,UklGRlwCAABXRUJQVlA4WAoAAAAQAAAAJwAAFgAAQUxQSOUAAAART6CobSM2Vgi99dsXEYHI6Z/hAXJtu3Eb8KQBg0r2Fk4a8GyvqVTgoQKNFQgqIMJ3BRHr1ZQSIvo/AZyKOFrLzOLdDLObcMTi3YhFZIooDcXzKMz7w2HBLhTWalU+s4QXZEVvCujPjJswwNDOMdEuPAFoHNGEozQ8WwOGf1CLdZa4ZVCL3XEFTLFsswuFmlrsTn6OJBTaKmJ3TBbsQ4E1PGGmsT56XvQGEN/fvEAOj784vvkFqcgvYBFNQjMsLDkwxK5e4jaHZ/nqY+zOnt0E0TaUZXXqdfhkGrMj2t5b4OvxkdI0AFZQOCBQAQAA8AYAnQEqKAAXAD7taKtOKaYkIiqsATAdiWwAx/X6pd/EnbOIdG/6RPH/rmFiDezOJqgbSbpIUylnc5GuR0vGmAD4PqtQjnTr2yHWWlIsf4QYxpt7VYzKl+p8hsoy+oUVwLd3+ZaTBs2Nwi/q5uQDeUDTs4atCd+ANZyu+v3Q/myN+mmAfnY0gxY18jXciMLCfITdagSvq9rinYW9hReiQAx4h09uBKKEKIRSIUKu4t4EccO2CAex95LB3Ovspl+z6s9KqoypyLACBIRhb2awr9pXibeXQ8H8LNogj1741pCnIs5FjLyWhJ0QdrAupA3kn0av9g84ED0NnC3VxXEJwasSV0MG2JHzpFeitFW79looxf4dDDtcbGDOS/Y/hqF37hSX5ozchYmg6QJAZ8b7Ys+OGEHmr/LF7HRoCnKj8ROwrmdahk3lb0jyeLC6gAAA',
    view: {target: [0.6, 1.4, -0.9], frame: {width: 2.3, height: 3.1}, yaw: -0.55, pitch: 0.04, fov: 35, pointSize: 0.0125, drift: 0.003},
  },
} satisfies Record<string, HeroCloud>;
