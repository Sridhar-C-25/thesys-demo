import Image from "next/image";
import Chat from "./Chat";

export default async function page() {
  const data = await fetch("https://dummyjson.com/products?limit=30").then(
    (res) => res.json()
  );
  return (
    <div className="grid grid-cols-2 p-5 gap-7">
      <div className="col-span-1">
        <h1 className="text-2xl font-bold mb-4">Products</h1>
        <ul className="grid grid-cols-1  md:grid-cols-2 gap-4">
          {data.products.map((product) => (
            <li key={product.id} className="border p-4 rounded-lg">
              <Image
                width={500}
                height={500}
                src={product.thumbnail}
                alt={product.title}
                className="mb-4 w-full h-48 object-cover rounded-md"
              />
              <h2 className="text-lg font-semibold mb-2">{product.title}</h2>
              <div className="flex justify-between">
                <p className="text-blue-500 font-bold">${product.price}</p>
                <p className="text-yellow-600">⭐{product.rating}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="col-span-1">
        <Chat />
      </div>
    </div>
  );
}
