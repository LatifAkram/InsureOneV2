import Logo from '@/components/ui/Logo.tsx'

const footerLinks = {
  Products: ['Car Insurance', 'Health Insurance', 'Life Insurance', 'Travel Insurance'],
  Company: ['About Us', 'Careers', 'Blog', 'Contact'],
  Legal: ['Privacy Policy', 'Terms of Service', 'IRDAI Registration'],
}

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white mt-20">
      <div className="max-w-[1200px] mx-auto px-5 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <Logo size="sm" />
            <p className="text-sm text-text-muted mt-4 leading-relaxed">
              Smart, AI-powered insurance for the modern world. Built on Guidewire InsuranceSuite.
            </p>
          </div>
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-display font-semibold text-sm mb-4">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-text-muted hover:text-text-main transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 mt-12 pt-8 text-center text-sm text-text-light">
          &copy; 2026 Insure One. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
