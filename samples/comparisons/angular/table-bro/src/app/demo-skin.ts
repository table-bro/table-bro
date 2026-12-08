import {matSkinConfig}                                                                                      from '@table-bro/angular-material';
import {type BroButton, type BroDropdown, type BroSkinComponents, type BroSkinConfig, events, registerSkin} from '@table-bro/core';

/**
 * The skin ships a toolbar with the search only: the demo adds a Filters button and a sample menu More. The buttons
 * of the skin mat are icons with tooltips.
 * @param config - the config of the skin
 */
export function withDemoToolbar(config: BroSkinConfig): BroSkinConfig {
  const icon = (name: string) => ({iconHTML: name});
  const buttons: (BroButton | BroDropdown)[] = [
    {buttonTitle: 'Filters', eventType: events.filtersToggleEvent, iconHTML: 'filter_list', buttonTooltip: 'Filters'},
    {
      buttonTitle: 'More',
      mode: 'navbar-dropdown',
      buttonTooltip: 'Your custom menu',
      options: [
        {value: 'action-1', title: 'Action', ...icon('filter_1')},
        {value: 'action-2', title: 'Another action', ...icon('filter_2')},
        {divider: true},
        {value: 'action-3', title: 'Something else here', ...icon('filter_3')}
      ]
    }
  ];

  return {...config, components: {...config.components, toolbarMain: {...config.components.toolbarMain, buttons}}};
}

/**
 * The states of the table as Lottie animations: the files of Lottie of the skin mat come with @table-bro/core
 * (dist/lottie), and angular.json copies them to assets/js/lottie.
 * @param config - the config of the skin
 */
export function withDemoLottie(config: BroSkinConfig): BroSkinConfig {
  // The player of Lottie loads in a chunk of its own with the start of the page, so the loading state plays before the
  // rows come; its element upgrades the tags
  import('@lottiefiles/lottie-player').catch(err => console.error(err));

  const states = (folder: string): BroSkinComponents['state']['states'] => ({
    loading: [`/assets/js/lottie/${folder}/loading.json`, 'Loading'],
    'no-data': [`/assets/js/lottie/${folder}/no-data.json`, 'No data'],
    'not-found': [`/assets/js/lottie/${folder}/no-data.json`, 'No records found'],
    fail: [`/assets/js/lottie/${folder}/fail.json`, 'Failed']
  });
  const state: BroSkinComponents['state'] = {
    fontIcon: false,
    lottie: true,
    lottieHTML: (iconSrc: string): string => `<lottie-player autoplay mode="normal" src="${iconSrc}"></lottie-player>`,
    states: states('mat'),
    statesDark: states('mat/dark')
  };

  return {...config, components: {...config.components, state}};
}

/** Registers the skin mat with the toolbar and the states of the demo, after provideTableBroMatSkin() has registered it. */
export function registerDemoSkins(): void {
  registerSkin('mat', withDemoLottie(withDemoToolbar(matSkinConfig)));
}
