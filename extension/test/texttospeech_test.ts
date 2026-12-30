import { expect } from 'chai';
import sinon from 'sinon';

import { tts } from '../texttospeech';

describe('tts.play', function () {
  let speak: sinon.SinonStub<[SpeechSynthesisUtterance], void>;
  let cancel: sinon.SinonStub;

  beforeEach(function () {
    speak = sinon.stub();
    cancel = sinon.stub();
    sinon.stub(window, 'speechSynthesis').value({ speak, cancel });
  });

  afterEach(function () {
    sinon.restore();
    tts.previousText = null;
  });

  it('removes zero-width non-joiners without changing visible text', function () {
    tts.play('\u200c日\u200c本\u200c語 カナ～！\u200c');

    expect(speak.callCount).to.equal(1);
    const [utterance] = speak.firstCall.args;
    expect(utterance.text).to.equal('日本語 カナ～！');
    expect(utterance.lang).to.equal('ja-JP');
  });

  it('does not interrupt speech for an invisible selection', function () {
    tts.play('\u200c\u200c');

    expect(cancel.called).to.be.false;
    expect(speak.called).to.be.false;
  });

  it('uses the spoken text for repeat suppression', function () {
    const clock = sinon.useFakeTimers({ toFake: ['Date'] });
    tts.play('先\u200c週');
    tts.play('先週');
    expect(speak.callCount).to.equal(1);

    clock.tick(1001);
    tts.play('先週');
    expect(speak.callCount).to.equal(2);
  });
});
