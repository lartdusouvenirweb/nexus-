"""Interface en ligne de commande NEXUS AI."""
import argparse
from nexus.commands import list_downloads, system_info


def main() -> None:
    parser = argparse.ArgumentParser(prog="nexus", description="Assistant personnel NEXUS AI")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("status", help="Afficher les informations système")
    downloads = sub.add_parser("downloads", help="Lister les fichiers téléchargés")
    downloads.add_argument("--limit", type=int, default=20)
    args = parser.parse_args()
    if args.command == "status":
        for key, value in system_info().items():
            print(f"{key}: {value}")
    elif args.command == "downloads":
        for path in list_downloads(args.limit):
            print(path)


if __name__ == "__main__":
    main()
