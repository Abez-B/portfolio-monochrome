declare module '*.svg' {
  import React = require('react');
  export const ReactComponent: React.FC<React.SVGProps<SVGSVGElement>>;
  const src: string;
  export default src;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpeg' {
  const content: string;
  export default content;
}

declare module '*.gif' {
  const content: string;
  export default content;
}

declare module '*.bmp' {
  const content: string;
  export default content;
}

declare module '*.tiff' {
  const content: string;
  export default content;
}

declare module 'three' {
  export type WebGLRenderer = any;
  export const WebGLRenderer: any;
  export type WebGLRenderTarget = any;
  export const WebGLRenderTarget: any;
  export type Scene = any;
  export const Scene: any;
  export type PerspectiveCamera = any;
  export const PerspectiveCamera: any;
  export type OrthographicCamera = any;
  export const OrthographicCamera: any;
  export type MeshPhysicalMaterial = any;
  export const MeshPhysicalMaterial: any;
  export type MeshStandardMaterial = any;
  export const MeshStandardMaterial: any;
  export type MeshBasicMaterial = any;
  export const MeshBasicMaterial: any;
  export type ShaderMaterial = any;
  export const ShaderMaterial: any;
  export type PointsMaterial = any;
  export const PointsMaterial: any;
  export type LineBasicMaterial = any;
  export const LineBasicMaterial: any;
  export type AmbientLight = any;
  export const AmbientLight: any;
  export type DirectionalLight = any;
  export const DirectionalLight: any;
  export type PointLight = any;
  export const PointLight: any;
  export type Group = any;
  export const Group: any;
  export type Mesh = any;
  export const Mesh: any;
  export type Points = any;
  export const Points: any;
  export type LineSegments = any;
  export const LineSegments: any;
  export type BufferGeometry = any;
  export const BufferGeometry: any;
  export type BufferAttribute = any;
  export const BufferAttribute: any;
  export type Float32BufferAttribute = any;
  export const Float32BufferAttribute: any;
  export type TorusGeometry = any;
  export const TorusGeometry: any;
  export type TorusKnotGeometry = any;
  export const TorusKnotGeometry: any;
  export type PlaneGeometry = any;
  export const PlaneGeometry: any;
  export type BoxGeometry = any;
  export const BoxGeometry: any;
  export type SphereGeometry = any;
  export const SphereGeometry: any;
  export type IcosahedronGeometry = any;
  export const IcosahedronGeometry: any;
  export type OctahedronGeometry = any;
  export const OctahedronGeometry: any;
  export type EdgesGeometry = any;
  export const EdgesGeometry: any;
  export type PMREMGenerator = any;
  export const PMREMGenerator: any;
  export type Color = any;
  export const Color: any;
  export type Vector2 = any;
  export const Vector2: any;
  export type Vector3 = any;
  export const Vector3: any;
  export type Clock = any;
  export const Clock: any;
  export type Fog = any;
  export const Fog: any;
  export type Raycaster = any;
  export const Raycaster: any;
  export const MathUtils: any;
  export const ACESFilmicToneMapping: any;
  export const SRGBColorSpace: any;
  export const DoubleSide: any;
  export const AdditiveBlending: any;
}
