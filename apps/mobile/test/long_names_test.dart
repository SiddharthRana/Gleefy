import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:gleefy/content/content.dart';
import 'package:gleefy/router/router.dart';
import 'package:gleefy/state/dream_team.dart';
import 'package:gleefy/state/games.dart';
import 'package:gleefy/state/providers.dart';
import 'package:material_ui/material_ui.dart';

import 'support/harness.dart';

/// Long names people type (sides, players, decks, cards) must fit on a small phone, also with
/// very large text: nothing may overflow. Set SHOTS to a folder to also save a picture of each screen.
final _shots = Platform.environment['SHOTS'];

Future<void> _loadFonts() async {
  for (final MapEntry(key: family, value: weights) in {
    'Fredoka': [500, 600, 700],
    'Nunito': [400, 600, 700, 800],
  }.entries) {
    final loader = FontLoader(family);
    for (final w in weights) {
      loader.addFont(File('assets/fonts/$family-$w.ttf').readAsBytes().then(ByteData.sublistView));
    }
    await loader.load();
  }
}

typedef _Names = ({String side1, String side2, String deck, String Function(int) card, String Function(int) player});

final _names = <String, _Names>{
  'unbroken': (
    side1: 'W' * 20,
    side2: 'M' * 20,
    deck: 'W' * 30,
    card: (i) => '$i'.padLeft(2, '0') + 'W' * 38,
    player: (i) => '$i'.padLeft(2, '0') + 'W' * 22,
  ),
  'words': (
    side1: 'The Magnificent Mums',
    side2: 'Unbeatable Underdogs',
    deck: 'Grandmother’s Favourite Heroes',
    card: (i) => '$i Commander Bartholomew Featherstone Jr',
    player: (i) => '$i Maximiliana Wellington',
  ),
};

void main() {
  setUpAll(_loadFonts);

  for (final MapEntry(key: kind, value: n) in _names.entries) {
    for (final scale in [1.0, 1.6]) {
      group('long names ($kind, text x$scale)', () {
        Future<void> start(WidgetTester tester, Harness h) async {
          tester.view.physicalSize = const Size(640, 1280);
          tester.view.devicePixelRatio = 2;
          tester.platformDispatcher.textScaleFactorTestValue = scale;
          addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
          await tester.pumpAndSettle();
        }

        Future<void> check(WidgetTester tester, String screen) async {
          await tester.pump(const Duration(milliseconds: 400));
          if (_shots != null) {
            final view = tester.binding.renderViews.first;
            await tester.runAsync(() async {
              // ignore: invalid_use_of_protected_member
              final image = await (view.layer! as OffsetLayer).toImage(Offset.zero & const Size(640, 1280));
              final png = await image.toByteData(format: ui.ImageByteFormat.png);
              File('$_shots/$kind-$scale-$screen.png').writeAsBytesSync(png!.buffer.asUint8List());
            });
          }
          expect(tester.takeException(), isNull, reason: '$screen overflows');
        }

        Future<void> tap(WidgetTester tester, Finder f) async {
          final list = find.byType(ListView);
          if (f.evaluate().isEmpty && list.evaluate().isNotEmpty) {
            await tester.drag(list.first, const Offset(0, 3000));
            await tester.pumpAndSettle();
          }
          if (f.evaluate().isEmpty) {
            await tester.scrollUntilVisible(f, 200, scrollable: find.byType(Scrollable).first);
          }
          await tester.ensureVisible(f.first);
          await tester.pumpAndSettle();
          await tester.tap(f.first);
          await tester.pumpAndSettle();
        }

        testWidgets('Dream Team', (tester) async {
          final h = await pumpApp(tester, content: realContent(), overrides: [premiumProvider.overrideWithValue(true)]);
          await start(tester, h);
          h.container
              .read(customDecksProvider.notifier)
              .save(name: n.deck, cards: [for (var i = 0; i < 14; i++) n.card(i)], photos: const {});
          final id = h.container.read(customDecksProvider).single.id;
          final router = h.container.read(routerProvider);
          router.go('/dream-team/decks');
          await tester.pumpAndSettle();
          await check(tester, 'dt1-decks');
          router.go('/dream-team/decks/$id');
          await tester.pumpAndSettle();
          await tester.drag(find.byType(ListView).first, const Offset(0, -500));
          await tester.pumpAndSettle();
          await check(tester, 'dt2-editor');
          router.go('/dream-team');
          await tester.pumpAndSettle();
          await tap(tester, find.text(n.deck));
          await check(tester, 'dt3-setup');
          await tester.scrollUntilVisible(find.text('Side 2'), 200, scrollable: find.byType(Scrollable).first);
          await tester.enterText(find.byType(TextField).at(0), n.side1);
          await tester.enterText(find.byType(TextField).at(1), n.side2);
          await tester.pumpAndSettle();
          await tap(tester, find.text('Start the draft'));
          for (var pick = 0; pick < 10; pick++) {
            if (pick == 2) await check(tester, 'dt4-turn');
            await tap(tester, find.text('Tap to flip'));
            if (pick == 4) await check(tester, 'dt5-flipped');
            await tap(tester, find.byIcon(Icons.add_circle_outline_rounded));
            if (pick == 0) await check(tester, 'dt6-handover');
            if (pick == 8) {
              await tap(tester, find.textContaining("I'm "));
              await tap(tester, find.textContaining("'s team"));
              await check(tester, 'dt7-their-team');
            } else if (pick < 9) {
              await tap(tester, find.textContaining("I'm "));
            }
          }
          await check(tester, 'dt8-vote');
          for (var role = 0; role < 5; role++) {
            await tap(tester, find.text(n.side1));
          }
          await tap(tester, find.text('See the verdict'));
          await check(tester, 'dt9-verdict');
          await tester.drag(find.byType(ListView).first, const Offset(0, -500));
          await tester.pumpAndSettle();
          await check(tester, 'dt9-verdict-more');
        });

        testWidgets('player names in the other games', (tester) async {
          final h = await pumpApp(tester);
          await start(tester, h);
          final router = h.container.read(routerProvider);
          h.container.read(lineupProvider.notifier).set([for (var i = 0; i < maxNames; i++) n.player(i)]);
          Future<void> open(GameMode mode) async {
            router.go('/play/${mode.id}/setup');
            await tester.pumpAndSettle();
          }

          router.go('/players');
          await tester.pumpAndSettle();
          await check(tester, 'g1-players');
          router.go('/party');
          await tester.pumpAndSettle();
          await check(tester, 'g2-party');

          await open(GameMode.thisOrThat);
          await check(tester, 'g3-setup');
          await tap(tester, find.text('Pass the phone'));
          await tap(tester, find.text('Start game'));
          await check(tester, 'g4-tot-turn');
          for (var round = 0; round < 3; round++) {
            for (var i = 0; i < maxNames; i++) {
              await tester.tap(find.textContaining('Tea').first);
              await tester.pumpAndSettle();
            }
            if (round == 0) await check(tester, 'g5-tot-reveal');
            await tap(tester, find.text(round == 2 ? 'See results' : 'Next round'));
          }
          await check(tester, 'g6-tot-results');

          h.container.read(lineupProvider.notifier).set([for (var i = 0; i < 2; i++) n.player(i)]);
          await open(GameMode.trivia);
          await tap(tester, find.text('Off'));
          await tap(tester, find.text('Start game'));
          await check(tester, 'g7-trivia');
          for (var round = 0; round < 3; round++) {
            await tap(tester, find.textContaining('Right'));
            await tap(tester, find.text(round == 2 ? 'See results' : 'Next round'));
          }
          await check(tester, 'g8-trivia-results');

          await open(GameMode.guess);
          await tap(tester, find.text('Start game'));
          await check(tester, 'g9-guess');
          await tap(tester, find.text('Got it!'));
          await tester.drag(find.byType(ListView).first, const Offset(0, -500));
          await tester.pumpAndSettle();
          await check(tester, 'g9-guess-scored');
        });
      });
    }
  }
}
