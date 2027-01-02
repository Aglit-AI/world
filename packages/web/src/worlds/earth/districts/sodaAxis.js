// EECS f3.flpl.gif and f4.flpl.gif have west up and south left.
// Entrance axis ~272 pixels from the south face, across a ~490 px
// building width. Fit to the measured width, retaining the terrace setbacks.
export const sodaAxis=({front,width})=>front-width*272/490;
