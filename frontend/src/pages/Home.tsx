import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/sections/Hero';
import ServicesPreview from '../components/sections/ServicesPreview';
import Gallery from '../components/sections/Gallery';
import Testimonials from '../components/sections/Testimonials';
import ContactCTA from '../components/sections/ContactCTA';
import InquiryBuilder from '../components/ui/InquiryBuilder';

const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-navy-900">
      <Navbar />
      <Hero />
      <ServicesPreview />
      <Gallery />
      <Testimonials />
      <ContactCTA />
      <InquiryBuilder />
      <Footer />
    </div>
  );
};

export default Home;
