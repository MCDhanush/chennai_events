import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const fadeIn = (
  element: Element | string,
  options: gsap.TweenVars = {}
) => {
  return gsap.fromTo(
    element,
    { opacity: 0 },
    { opacity: 1, duration: 0.8, ease: 'power2.out', ...options }
  );
};

export const slideUp = (
  element: Element | string | NodeListOf<Element>,
  options: gsap.TweenVars = {}
) => {
  return gsap.fromTo(
    element,
    { opacity: 0, y: 50 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', ...options }
  );
};

export const slideInLeft = (
  element: Element | string,
  options: gsap.TweenVars = {}
) => {
  return gsap.fromTo(
    element,
    { opacity: 0, x: -60 },
    { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out', ...options }
  );
};

export const slideInRight = (
  element: Element | string,
  options: gsap.TweenVars = {}
) => {
  return gsap.fromTo(
    element,
    { opacity: 0, x: 60 },
    { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out', ...options }
  );
};

export const staggerChildren = (
  parent: Element | string,
  childSelector: string,
  options: gsap.TweenVars = {}
) => {
  return gsap.fromTo(
    `${typeof parent === 'string' ? parent : ''} ${childSelector}`,
    { opacity: 0, y: 40 },
    {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.15,
      ease: 'power3.out',
      ...options,
    }
  );
};

export const parallax = (element: Element | string, speed = 0.5) => {
  return gsap.to(element, {
    yPercent: -50 * speed,
    ease: 'none',
    scrollTrigger: {
      trigger: element,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  });
};

export const createScrollReveal = (
  element: Element | string,
  options: gsap.TweenVars = {}
) => {
  return gsap.fromTo(
    element,
    { opacity: 0, y: 60 },
    {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 85%',
        end: 'bottom 20%',
        toggleActions: 'play none none none',
      },
      ...options,
    }
  );
};

export const createStaggerScrollReveal = (
  elements: string | NodeListOf<Element>,
  options: gsap.TweenVars = {}
) => {
  return gsap.fromTo(
    elements,
    { opacity: 0, y: 50 },
    {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: typeof elements === 'string' ? elements : (elements[0] as Element),
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
      ...options,
    }
  );
};

export const scaleIn = (
  element: Element | string,
  options: gsap.TweenVars = {}
) => {
  return gsap.fromTo(
    element,
    { opacity: 0, scale: 0.8 },
    { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.7)', ...options }
  );
};

export const textReveal = (element: Element | string) => {
  return gsap.fromTo(
    element,
    {
      clipPath: 'inset(0 100% 0 0)',
      opacity: 0,
    },
    {
      clipPath: 'inset(0 0% 0 0)',
      opacity: 1,
      duration: 1,
      ease: 'power4.out',
    }
  );
};

export { ScrollTrigger };
export default gsap;
