export type Rgb = {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array;
};

export const blank = (width: number, height: number): Rgb => ({
  width,
  height,
  data: new Uint8Array(width * height * 3),
});

export const copyOf = (image: Rgb): Rgb => ({
  width: image.width,
  height: image.height,
  data: image.data.slice(),
});

export const clampByte = (value: number) =>
  value <= 0 ? 0 : value >= 255 ? 255 : Math.round(value);
