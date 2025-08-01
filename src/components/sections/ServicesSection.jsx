import { Leaf, Package, PhoneCall } from "lucide-react";

export default function ServicesSection() {
  const services = [
    {
      id: 1,
      title: "Large Assortment",
      description:
        "We offer many different types of products with fewer variations in each category.",
      icon: <Leaf className="h-8 w-8" />,
    },
    {
      id: 2,
      title: "Fast & Free Shipping",
      description:
        "4-day or less delivery time, free shipping and an expedited delivery option.",
      icon: <Package className="h-8 w-8" />,
    },
    {
      id: 3,
      title: "24/7 Support",
      description:
        "Answers to any business related inquiry 24/7 and in real-time.",
      icon: <PhoneCall className="h-8 w-8" />,
    },
  ];

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-2">About us</h2>
        <p className="text-gray-600 text-center mb-12">
          Order now and appreciate the beauty of nature
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col items-center text-center"
            >
              <div className="w-24 h-24 bg-[#f5efd6] rounded-full flex items-center justify-center mb-4">
                {service.icon}
              </div>
              <h3 className="font-bold text-lg mb-2">{service.title}</h3>
              <p className="text-gray-600">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
