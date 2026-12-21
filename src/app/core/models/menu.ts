export interface MenuItem {
  title: string;
  icon: string;
  route: string;
}

export interface MenuGroup {
  category: string;
  items: MenuItem[];
}
