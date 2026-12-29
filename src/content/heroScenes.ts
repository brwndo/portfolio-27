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
  /** Set when the cloud's alpha marks a figure (0 is background). Its points use this size and hide what is behind them. */
  figureSize?: number;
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
      'data:image/webp;base64,UklGRtABAABXRUJQVlA4WAoAAAAQAAAAJwAAFgAAQUxQSAoBAAARb6CgbSM3dgD2vvuPiIDC20GSPyUGuNn+uU0MjOAwgagYgZaHitK/I5YXoBe6w3Q553x2r7SB/1rAaQSWUfizQkT/FbZt2zBA9+4Xi8JbASgNhLLdqkWN0lqrzQvZ4RhlhFa4ZDmtALFhpQwaaGi1AND3lmmm3BlAQWY3ITMkOzT15Oqi0fw39y7Slew6ZIfY0vFP5lXQMM+dFcB3lo1PmooalY6JBh0uiTQuM6LZYIVxUyZfnmh+xyRF5fMfRS25HJdOuf+4sdtAUtCcGUL+2hrgq3S0yv2RswpfRKPbgHHtjEJMdD/scInd1pWtpM0lN6YyO4g7vEjE+XT9rMct5AT68Wiy9lLXAlZQOCCgAAAAkAUAnQEqKAAXAD6tQplJpiOiITVYDADAFYlnAM+gFF/MdPipjexmi9nxJNWKn5CajHvKvKwA/t4I+pv+5eWo/ptM2iMGfBEQkrF9jLuOTTn//bKGnBV64sOOES0/iwA9S7dfeIj/dA92WO5GS3XZ9dyDFXl8fovvoxKuy9N1IlSnnzmjxOW9ILiF1ZMTg3kaKmqPNOcuHbLzBMb0IAAAAA==',
    view: {
      target: [0.58, 1.44, 1.86],
      frame: {width: 0.95, height: 1.4},
      yaw: -0.07,
      pitch: 0.01,
      fov: 21.5,
      pointSize: 0.0105,
      figureSize: 0.0041,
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
