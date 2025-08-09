import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBCv2SRnSBbKXuph8kS-hMjBTFoiZdMTCo',
  authDomain: 'com.cedarflow.app',
  projectId: 'cedar-flow',
  storageBucket: 'cedar-flow.firebasestorage.app',
  messagingSenderId: '372241126530',
  appId: '1:372241126530:ios:abe2d651efa5dbb116909b',
};

const app = initializeApp(firebaseConfig);
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
const db = getFirestore(app);

export { app, auth, db }; 