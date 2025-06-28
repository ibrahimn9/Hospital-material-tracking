# Guide for administrators

Administrators describe the facility, keep the inventory, manage the
accounts and can act on every repair request. The interface is in French;
the names of buttons and menus are quoted here as they appear on screen.

## Signing in

Open the address of MatGuard and sign in with your username and password.
You land on the **Tableau de bord**. The first time, open **Mon profil**
from the top bar and change the password you were given.

![The sign-in page](../images/sign-in.png)

## The dashboard

The dashboard sums up the inventory and the repair requests: how many items
there are, how many work, how many are broken or under maintenance, and how
many requests are still open. Below, charts show the requests filed each
month and the equipment by state, structure and type.

![The administrator's dashboard](../images/admin-dashboard.png)

Each chart also exists as a table for screen readers.

## Describing the facility

**Gestion des Salles et Structures** holds the places, from the largest to
the smallest: **Structures**, **Services**, **Bureaux** and **Salles**. Each
level belongs to one of the level above: a service to a structure, an
office to a service, a room to an office.

![The rooms of the facility](../images/admin-places.png)

- Pick a tab (the arrow keys also move between tabs).
- Fill in **Nom**, choose the parent and press **Ajouter**.
- **Modifier** opens the form on a row; **Supprimer** asks for
  confirmation.

A name must be unique among its siblings. A place that still contains
others, or equipment, cannot be deleted: empty it first.

Start with the structures and go down: a room needs an office, which needs
a service.

## Keeping the inventory

**Gestion des Matériaux** lists the equipment, twenty items a page, sorted
by name. Each row says where the item stands (room, then structure ›
service › office), its type and its state.

![The inventory](../images/admin-inventory.png)

### Finding equipment

- **Rechercher** looks for the text in the name, the model and the
  description, as you type.
- **Type**, **État**, **Structure** and **Service** narrow the list. The
  services offered are those of the chosen structure.
- The filters and the page are part of the address: bookmark it or send it
  to a colleague to share the same view.

### Adding and changing an item

Press **Ajouter un matériel**, then fill in the name, model, type, state,
room and the person in charge of it. The description is optional.
**Modifier** on a row opens the same form; clearing the description removes
it.

### Exporting

**Exporter en CSV** downloads the items matching the current filters, every
page at once, as a spreadsheet that opens with its accents in Excel set to
French. **Exporter en PDF** produces a printable inventory with the filters
used written at the top.

### An item's page

Click the name of an item to open its page: where it is, who is in charge
of it, and the history of every repair request about it, with the
technician, the dates and the report.

![An item and its repair history](../images/admin-equipment.png)

## Managing accounts

**Gestion des Utilisateurs** lists the accounts with their role.

![The accounts](../images/admin-accounts.png)

- **Créer un compte**: first name, last name, birth date, username, role
  and a first password (8 characters or more, with letters and digits).
  Give the password to the person and ask them to change it from their
  profile.
- **Modifier**: change the name, role or username. Leave the password
  empty to keep it; a new password ends the person's open sessions.
- **Supprimer**: you cannot delete your own account, nor one that is still
  in charge of equipment. Hand the equipment to someone else first.

The roles are:

| Role           | What the person can do                                        |
| -------------- | ------------------------------------------------------------- |
| Administrateur | Everything in this guide                                      |
| Technicien     | Handle the repair requests, read the inventory, export it     |
| Utilisateur    | File repair requests and follow them, see their own equipment |

## Repair requests

**Demandes de réparation** shows every request, as technicians see them.
You can take, reject or close any of them, including those another
technician has taken. See the [technicians' guide](technician.md) for each
step.

## Your profile

**Mon profil**, at the top right, changes your name and your password.
Changing the password signs you out everywhere else.
