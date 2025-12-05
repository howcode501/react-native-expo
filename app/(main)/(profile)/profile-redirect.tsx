import { Redirect } from 'expo-router';

export default function ProfileIndex() {
  // Redirect to the userProfile/UserProfile screen for your own profile
  return <Redirect href="/(main)/(profile)/userProfile/UserProfile" />;
}