/** Up-component of the screen's normal from beta/gamma: +1 screen to the ceiling, −1 screen to the floor. */
export const faceUp = (beta: number, gamma: number) => Math.cos((beta * Math.PI) / 180) * Math.cos((gamma * Math.PI) / 180)
