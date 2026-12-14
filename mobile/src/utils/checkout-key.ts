import { CryptoDigestAlgorithm, digestStringAsync } from "expo-crypto";

export async function checkoutKey(uid: string, cartKey: string) {
  return "ucverse-checkout:" + await digestStringAsync(
    CryptoDigestAlgorithm.SHA256, uid + ":" + cartKey
  );
}
