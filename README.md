# YPCEP Registration Forms

This application powers the registration forms for the [Young Professionals Career Engagement Program](https://byums-mentoring.byu.edu/).
It loads registrations into the main repo, [YPCEP/yp-manager](https://github.com/YPCEP/yp-manager).

The forms are deployed at
https://byums-mentoring.byu.edu/young-professionals-registration
and
https://byums-mentoring.byu.edu/coaches-registration.
This application not intended to be hosted elsewhere as-is, as our branding and trademark rights are reserved.

## Development

See [YP Manager development instructions](https://github.com/YPCEP/yp-manager/blob/main/DEVELOPMENT.md), specifically the 'Create and seed database' and 'Create S3' sections.

## Running Tests

For easy and deterministic tests, run the test Docker Compose stack:

`docker compose -f docker-compose.tests.yaml --renew-anon-volumes -d --build`

The `--renew-anon-volumes` flag **must be set** to ensure a fresh state on each run.

## Contributing

Generally, the form and its features are decided and developed by the YPCEP Program Development Team.

Contributions and issues should pertain to the YPCEP/BYUMS registration form **specifically**.
Support for forks and custom deployments is **not guaranteed**.

That said, contributions must follow the [YP Manager contribution guidelines](https://github.com/YPCEP/yp-manager/blob/main/CONTRIBUTING.md).

## License

This repository is licensed under the [GNU Affero General Public License v3.0 or later](https://spdx.org/licenses/AGPL-3.0-or-later.html).
Many components, such as [UI elements](https://github.com/YPCEP/yp-manager/tree/main/ui/src/components), are borrowed from the main repo.
The main repo is MIT licensed, and so are the components originating there.
