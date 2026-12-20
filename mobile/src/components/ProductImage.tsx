import { useState } from "react";
import { Image } from "react-native";
import { Package } from "lucide-react-native";
import { demoShirtImage, productImagePath } from "../../../shared/src/merchandise";
import { getProductImageUrl } from "@/utils/product-image";

interface Props {
  image?: string | null;
  productId?: string;
  name?: string;
  iconSize?: number;
}

export default function ProductImage({ image, productId, ...props }: Props) {
  const path = productImagePath(image, productId);
  return <ResolvedImage key={path ?? "missing"} image={path} {...props} />;
}

function ResolvedImage({ image, name, iconSize = 28 }: Props) {
  const [failed, setFailed] = useState(false);
  const uri = getProductImageUrl(image);
  if (!uri || failed) return <Package size={iconSize} color="#94A3B8" />;

  return (
    <Image
      source={image === demoShirtImage
        ? require("../../../web/public/images/products/uc-tshirt.png")
        : { uri }}
      accessibilityLabel={name || "Product"}
      resizeMode="contain"
      className="h-full w-full"
      onError={() => setFailed(true)}
    />
  );
}
