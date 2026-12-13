import type {
    NavigatorScreenParams,
} from "@react-navigation/native";

export type MainTabParamList = {
  Home: undefined;
  Shop: { category?: string } | undefined;
  Cart: undefined;
  Account: { ordersAt?: number } | undefined;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabParamList>;
  ProductDetails: {
    productId: string;
  };
};