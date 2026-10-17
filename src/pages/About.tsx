import { motion } from 'framer-motion'
import { BadgeCheck, ShieldCheck, Truck, Headphones, Target, Users, Award, Heart } from 'lucide-react'

export default function About() {
  const values = [
    { icon: BadgeCheck, title: 'Quality First', desc: 'We carefully select every product to ensure it meets our quality standards.' },
    { icon: ShieldCheck, title: 'Trust & Security', desc: 'Your data and payments are protected with industry-standard security.' },
    { icon: Truck, title: 'Fast & Reliable', desc: 'We deliver across Pakistan with speed and care, every single time.' },
    { icon: Headphones, title: 'Customer First', desc: 'Our support team is here to help you 7 days a week.' },
  ]

  const stats = [
    { icon: Users, value: '50,000+', label: 'Happy Customers' },
    { icon: Award, value: '4.8/5', label: 'Average Rating' },
    { icon: Truck, value: '120+', label: 'Cities Served' },
    { icon: Heart, value: '10,000+', label: 'Products' },
  ]

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-50 to-white py-16">
        <div className="container-app text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold sm:text-4xl">About Smart Buy</motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mx-auto mt-4 max-w-2xl text-gray-600">
            Smart Buy is Pakistan's premier online shopping destination, dedicated to bringing you quality products at great prices with a shopping experience that's smart, simple, and secure.
          </motion.p>
        </div>
      </section>

      <section className="container-app py-16">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card p-6 text-center">
              <s.icon className="mx-auto h-8 w-8 text-brand-600" />
              <p className="mt-3 text-2xl font-bold">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 py-16">
        <div className="container-app">
          <div className="text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">Our Values</h2>
            <p className="mt-2 text-sm text-gray-500">What drives us every day</p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50"><v.icon className="h-6 w-6 text-brand-600" /></div>
                <h3 className="mt-4 font-semibold">{v.title}</h3>
                <p className="mt-1 text-sm text-gray-500">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-app py-16">
        <div className="mx-auto max-w-2xl text-center">
          <Target className="mx-auto h-10 w-10 text-brand-600" />
          <h2 className="mt-4 text-2xl font-bold">Our Mission</h2>
          <p className="mt-3 text-gray-600">
            To make quality shopping accessible to every Pakistani household. We believe everyone deserves great products, fair prices, and a shopping experience that respects their time and money. We're not just another online store — we're your smart shopping partner.
          </p>
        </div>
      </section>
    </div>
  )
}
