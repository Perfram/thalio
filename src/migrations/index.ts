import * as migration_20260717_140853 from './20260717_140853';
import * as migration_20260718_092358_case_studies from './20260718_092358_case_studies';
import * as migration_20260720_031621_localization from './20260720_031621_localization';
import * as migration_20260720_044427 from './20260720_044427';
import * as migration_20260720_050000_fix_footer_columns from './20260720_050000_fix_footer_columns';
import * as migration_20260803_100052_legal from './20260803_100052_legal';

export const migrations = [
  {
    up: migration_20260717_140853.up,
    down: migration_20260717_140853.down,
    name: '20260717_140853',
  },
  {
    up: migration_20260718_092358_case_studies.up,
    down: migration_20260718_092358_case_studies.down,
    name: '20260718_092358_case_studies',
  },
  {
    up: migration_20260720_031621_localization.up,
    down: migration_20260720_031621_localization.down,
    name: '20260720_031621_localization',
  },
  {
    up: migration_20260720_044427.up,
    down: migration_20260720_044427.down,
    name: '20260720_044427',
  },
  {
    up: migration_20260720_050000_fix_footer_columns.up,
    down: migration_20260720_050000_fix_footer_columns.down,
    name: '20260720_050000_fix_footer_columns',
  },
  {
    up: migration_20260803_100052_legal.up,
    down: migration_20260803_100052_legal.down,
    name: '20260803_100052_legal'
  },
];
