import { Redirect } from 'expo-router';

export default function ProfileIndex() {
  // Redirect to the user's own profile
  return <Redirect href="/(main)/(profile)/userProfile/UserProfile" />;
}