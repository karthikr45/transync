/** Patient-device linking remains owned by the mobile application in this phase. */
export function isInventoryActionEnabled(action: string): boolean {
  return action !== "assign" && action !== "return";
}
