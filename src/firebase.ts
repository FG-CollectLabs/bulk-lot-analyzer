import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyAlbUj8Z-FH-_QQEjZGPpTmlbQFbIu-SI0',
  authDomain: 'collection-showcase-auth.firebaseapp.com',
  projectId: 'collection-showcase-auth',
  storageBucket: 'collection-showcase-auth.firebasestorage.app',
  messagingSenderId: '619611794779',
  appId: '1:619611794779:web:854f40cc70b88b33eefe7e',
  measurementId: 'G-WYST46H5ND',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
