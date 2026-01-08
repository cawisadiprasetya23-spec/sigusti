// apps/web/src/utils/menu.utils.js

export function filterMenuByRole(menuConfig, role) {
  return menuConfig
    .filter((group) => group.roles.includes(role))
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(role)),
    }))
    .filter((group) => group.items.length > 0);
}
