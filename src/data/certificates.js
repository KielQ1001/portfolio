import { assetUrl } from '../utils/assetUrl'

// Framed Coursera certificates displayed as a vertical gallery pair on the left studio wall
export const CERTIFICATES = [
  {
    id: 'cert-ibm',
    label: 'IBM Certificate',
    imageUrl: assetUrl('models/Coursera%20PN2AHJU0C4LJ.png'),
    pdfUrl: assetUrl('models/Coursera%20PN2AHJU0C4LJ.pdf'),
    position: [-1.92, 1.445, -1.02],
  },
  {
    id: 'cert-google',
    label: 'Google Certificate',
    imageUrl: assetUrl('models/Coursera%20IC9LIJ9U1OMF.png'),
    pdfUrl: assetUrl('models/Coursera%20IC9LIJ9U1OMF.pdf'),
    position: [-1.92, 0.985, -1.02],
  },
]
