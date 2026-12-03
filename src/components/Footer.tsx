import { MapPin, Phone, Mail } from "lucide-react";

export default function Footer() {
    return (
        <footer className="footer" id="about">
            <div className="footer-main">
                <div className="footer-brand">
                    <a href="/" className="logo">
                        STAR<span>CINEPLEX</span>
                    </a>

                    <p>
                        Experience cinema like never before.
                        Discover stories, emotions and unforgettable moments.
                    </p>

                    <div className="footer-socials">
                        <a href="#"><span>f</span></a>
                        <a href="#"><span>▶</span></a>
                    </div>
                </div>

                <div className="footer-column">
                    <h4>Explore</h4>
                    <a href="/">Home</a>
                    <a href="#now-showing">Now Showing</a>
                    <a href="#coming-soon">Coming Soon</a>
                </div>

                <div className="footer-column">
                    <h4>Information</h4>
                    <a href="#about">About Us</a>
                    <a href="#about">Privacy Policy</a>
                    <a href="#about">Terms & Conditions</a>
                </div>

                <div className="footer-column">
                    <h4>Contact</h4>
                    <p><MapPin size={15} /> Chennai, India</p>
                    <p><Phone size={15} /> +91 98765 43210</p>
                    <p><Mail size={15} /> hello@starcineplex.com</p>
                </div>
            </div>

            <div className="footer-bottom">
                <p>© 2026 Star Cineplex. All rights reserved.</p>
                <p>Designed for movie lovers.</p>
            </div>
        </footer>
    );
}