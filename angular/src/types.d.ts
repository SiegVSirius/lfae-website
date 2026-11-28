/** angular.json loads .svg files as text (brand SVGs inlined at build time). */
declare module '*.svg' {
  const content: string;
  export default content;
}
