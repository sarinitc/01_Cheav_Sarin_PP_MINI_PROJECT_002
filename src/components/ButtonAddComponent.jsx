"use client";

import { Button } from "@heroui/react";
import { addToast } from "@heroui/react";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cartStore";

export default function ButtonAddComponent({ product }) {
  const { data: session } = useSession();
  const { addItem } = useCartStore();
  const [burst, setBurst] = useState(false);

  const handleAdd = () => {
    if (!session) {
      addToast({ title: "Please log in to add to cart", color: "warning" });
      return;
    }

    addItem({
      productId: product.productId,
      name: product.name ?? product.productName,
      price: product.price,
      imageUrl: product.imageUrl,
    });
    setBurst(true);
    setTimeout(() => setBurst(false), 600);
    addToast({ title: "Added to cart!", color: "success" });
  };

  return (
    <div className="relative">
      {/* burst rings */}
      <AnimatePresence>
        {burst && (
          <>
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="absolute inset-0 rounded-full bg-lime-400"
                initial={{ opacity: 0.7, scale: 1 }}
                animate={{ opacity: 0, scale: 2 + i * 0.4 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      <motion.div
        animate={burst ? { scale: [1, 1.25, 1] } : {}}
        transition={{ duration: 0.3 }}
      >
        <Button
          isIconOnly
          aria-label="Add to cart"
          onPress={handleAdd}
          className="size-11 rounded-full bg-lime-400 text-xl font-light text-gray-900 shadow-sm transition hover:bg-lime-300 active:scale-95"
        >
          +
        </Button>
      </motion.div>
    </div>
  );
}
