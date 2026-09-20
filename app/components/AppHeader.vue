<script setup>
import { ref } from 'vue'

const menuOpen = ref(false)
const { open: openContact } = useContactEnquiry()
const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
}

const closeMenu = () => {
  menuOpen.value = false
}
</script>

<template>
  <div class="legal-banner">
    <p>
      I AM NOT AN ATTORNEY LICENSED TO PRACTICE LAW IN THE STATE OF GEORGIA, AND I MAY NOT GIVE LEGAL ADVICE OR ACCEPT FEES FOR LEGAL ADVICE.
    </p>
  </div>
  <header class="header">
    <!-- Georgia Certified -->
    <div class="georgia-commissioned">
  <div class="commissioned-label">
    <span class="peach" aria-hidden="true">🍑</span>
    <span>Georgia Commissioned</span>
  </div>

  <div class="notary-names">
    <NuxtLink to="/jonthuem" @click="closeMenu">
      Jonthue Michel
    </NuxtLink>

    <span aria-hidden="true">·</span>

    <NuxtLink to="/byrnam" @click="closeMenu">
      Byrna Michel
    </NuxtLink>
  </div>
</div>

    <!-- Main Header -->
    <div class="header-main">

      <!-- Logo -->
      <NuxtLink
        to="/"
        class="logo"
        @click="closeMenu"
      >
        <img
          src="../assets/images/logo.png"
          alt="The Michel Notary Group"
        />
      </NuxtLink>

      <!-- Desktop Navigation -->
      <nav class="desktop-nav">
        <NuxtLink to="/home" class="shadow-text">HOME</NuxtLink>
        <NuxtLink to="/about" class="shadow-text">ABOUT US</NuxtLink>
        <NuxtLink to="/services" class="shadow-text">SERVICES</NuxtLink>
        <button type="button" class="shadow-text" @click="openContact()">CONTACT US</button>
      </nav>

      <!-- Mobile Hamburger -->
      <button
        class="menu-button"
        type="button"
        aria-label="Toggle navigation menu"
        :aria-expanded="menuOpen"
        @click="toggleMenu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>

    <!-- Mobile Menu -->
    <nav
      v-if="menuOpen"
      class="mobile-nav"
    >
      <!-- <NuxtLink to="/about" @click="closeMenu">
        THE TEAM
      </NuxtLink> -->
        <NuxtLink to="/about"  class="shadow-text">ABOUT</NuxtLink>

      <NuxtLink to="/services" @click="closeMenu">
        SERVICES
      </NuxtLink>

      <button type="button" @click="openContact()">CONTACT US</button>
    </nav>
  </header>
</template>

<style scoped>/* =========================
   DESKTOP + TABLET
   ========================= */

.header {
  width: 100%;
  position: relative;
}

.header-main {
  width: 100%;
  height: 70px;

  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;

  padding: 0 36px;
  box-sizing: border-box;
}

/* LOGO */

.logo {
  justify-self: start;
  display: flex;
  align-items: center;
}

.logo img {
  width: 180px;
  height: auto;
  display: block;
   filter:
    drop-shadow(0 0 4px rgba(0, 0, 0, 1))
    drop-shadow(0 0 10px rgba(0, 0, 0, 0.9));
}

/* GEORGIA CERTIFIED */

.certified {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);

  width: 440px;

  display: flex;
  justify-content: center;
  align-items: flex-start;

  z-index: 10;
}

.certified-bg {
  display: block;

  width: 100%;
  height: auto;

  object-fit: contain;
}

/* NAVIGATION */

.desktop-nav {
  grid-column: 3;

  justify-self: end;

  display: flex;
  align-items: center;
  gap: 27px;
}

.desktop-nav a {
  color: #ffffff;
  text-decoration: none;

  font-size: 15px;
  font-weight: 400;

  white-space: nowrap;
}

.desktop-nav a:hover,
.desktop-nav a.router-link-active {
  color: #d5a846;
}


/* MOBILE ELEMENTS OFF */

.menu-button,
.mobile-nav {
  display: none;
}


/* =========================
   TABLET
   ========================= */

@media (min-width: 769px) and (max-width: 1024px) {

  .header-main {
    padding: 0 24px;
  }

  .logo img {
    width: 155px;
  }

  .desktop-nav {
    gap: 18px;
  }

  .desktop-nav a {
    font-size: 15px;
  }

  .certified {
    font-size: 13px;
  }

  .peach {
    font-size: 19px;
  }
}


/* =========================
   MOBILE
   ========================= */

@media (max-width: 768px) {

  .header {
    width: 100%;
  }


  /* BLACK CERTIFICATION BAR */

  .certified {
    position: static;
    transform: none;

    width: 100%;
    height: 44px;

    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;

    background: #000000;

    color: #e4934a;
    font-size: 18px;

    box-sizing: border-box;
  }

  .peach {
    font-size: 24px;
  }


  /* BLUE HEADER */

  .header-main {
    width: 100%;
    height: 80px;

    display: flex;
    justify-content: space-between;
    align-items: center;

    padding: 0 24px;
    box-sizing: border-box;
  }


  /* LOGO */

  .logo img {
    width: 175px;
  }


  /* DESKTOP NAV OFF */

  .desktop-nav {
    display: none;
  }


  /* HAMBURGER */

  .menu-button {
    width: 40px;
    height: 34px;

    display: flex;
    flex-direction: column;
    justify-content: space-between;

    padding: 4px 0;

    border: none;
    background: transparent;

    cursor: pointer;
  }

  .menu-button span {
    width: 40px;
    height: 5px;

    display: block;

    background: #ffffff;
  }


  /* MOBILE DROPDOWN */

  .mobile-nav {
    position: absolute;
    z-index: 1000;

    top: 124px;
    left: 0;
    right: 0;

    display: flex;
    flex-direction: column;

    padding: 20px 24px;

    background: #050B36;

    box-sizing: border-box;
  }

  .mobile-nav a {
    padding: 16px 0;

    color: #ffffff;
    text-decoration: none;
    font-size: 16px;

    border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  }

  .mobile-nav a:hover,
  .mobile-nav a.router-link-active {
    color: #d5a846;
  }
}
.certified {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);

  width: 400px;
  height: 80px;

  z-index: 10;
}

.certified-bg {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  z-index: 0;
}

.certified-bg path {
  fill: rgba(1, 8, 28, 0.94);
}

.certified-content {
  position: relative;
  z-index: 1;

  height: 100%;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  color: #f28c38;
}

.header {
  position: relative;
  width: 100%;
  z-index: 100;

  box-shadow:
    0 3px 5px rgba(0, 0, 0, 0.45),
    0 8px 18px rgba(0, 0, 0, 0.35),
    0 15px 35px rgba(0, 0, 0, 0.20);
}

@media (max-width: 768px) {
  .certified {
    display: none;
  }

  .mobile-nav {
    top: 100%;
  }
}

/* =========================
   DESKTOP + TABLET LOGO OVERRIDE
   ========================= */

@media (min-width: 769px) {

  

  .logo img {
    width: 230px;
    height: auto;
  }
}

.legal-banner {
  container-type: inline-size;
  overflow-x: auto;
  padding: 9px 12px;
  background: linear-gradient(
    100deg,
    #780d18 0%,
    #bd1824 45%,
    #e12b32 72%,
    #990f20 100%
  );
  color: #fff;
  text-align: center;
  background-size: 300% 100%;
  animation: red-gradient 10s ease-in-out infinite alternate;
}

.legal-banner p {
  width: max-content;
  min-width: 100%;
  margin: 0;
  white-space: nowrap;
  font-family: Arial, Helvetica, sans-serif;
  font-size: clamp(11px, 1.05cqw, 14px);
  font-weight: 800;
  line-height: 1.65;
  text-shadow:
    0 1px 2px rgba(35, 0, 5, 0.85),
    0 2px 5px rgba(35, 0, 5, 0.45);
}

@media (max-width: 640px) {
  .legal-banner {
    padding: 13px 12px;
  }

  .legal-banner p {
    font-size: 11px;
    line-height: 1.75;
  }
}
@keyframes red-gradient {
  from {
    background-position: 0% 50%;
  }
  to {
    background-position: 100% 50%;
  }
}
.legal-banner {
  position: sticky;
  top: 0;
  z-index: 1000;
}

.georgia-commissioned {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
  color: #f4bd42;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
}

.georgia-commissioned .peach {
  font-size: 27px;
  line-height: 1;
  flex-shrink: 0;
}
/* Peach and text centered within the desktop navbar */
.georgia-commissioned {
  position: absolute;
  top: 35px;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 25;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;

  color: #f4bd42;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
}

.georgia-commissioned .peach {
  font-size: 27px;
  line-height: 1;
  flex-shrink: 0;
}

/* Give it a centered row on smaller screens to avoid overlap */
@media (max-width: 1200px) {
  .georgia-commissioned {
    position: static;
    transform: none;
    width: 100%;
    padding: 12px 16px 4px;
    box-sizing: border-box;
  }
}

/* Keep the mobile menu below the entire header */
@media (max-width: 768px) {
  .mobile-nav {
    top: 100%;
  }
}
.header-main {
  align-items: center;
}

.header-main .logo {
  position: static;
  transform: none;
  display: flex;
  align-items: center;
  align-self: center;
}

.header-main .logo {
  transform: translateY(-6px);
}
.notary-names {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 6px;
  font-size: 12px;
}

.notary-names a {
  color: #f5f0e4;
  
  text-decoration-color: #dfbd7570;

}

.notary-names a:hover {
  color: #f4bd42;
}

.notary-names a:focus-visible {
  outline: 2px solid #f4bd42;
  outline-offset: 4px;
}

.notary-names > span {
  color: #dfbd75;
}
.georgia-commissioned {
  flex-direction: column;
  gap: 0;
}

.commissioned-label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.notary-names a,
.notary-names a:hover,
.notary-names a:active,
.notary-names a:visited,
.notary-names a.router-link-active {
  color: #ffffff;
  text-decoration: none;
  text-shadow: none;
}
.notary-names a:hover {
  color: #f4bd42;
  text-decoration: none;
  text-shadow: none;
}
</style>