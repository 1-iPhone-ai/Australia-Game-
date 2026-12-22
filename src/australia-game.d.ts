/** The joined game (tools/build/join.mjs). vite.config.ts says which file it is. */
declare module "australia-game" {
  const AustraliaGame: () => import("react").ReactElement;
  export default AustraliaGame;
}
