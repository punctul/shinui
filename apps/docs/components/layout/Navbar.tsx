import { GithubLink } from "./GithubLink";
import { MobileNavTrigger } from "./MobileNavTrigger";
import { NavbarBrand } from "./NavbarBrand";
import { NavbarLinks } from "./NavbarLinks";
import { NavbarShell } from "./NavbarShell";
import { SearchLauncher } from "./SearchLauncher";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  return (
    <NavbarShell
      menu={<MobileNavTrigger />}
      brand={<NavbarBrand />}
      navigation={<NavbarLinks />}
      actions={
        <>
          <SearchLauncher />
          <ThemeToggle />
          <GithubLink />
        </>
      }
    />
  );
}
