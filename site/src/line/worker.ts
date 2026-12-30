import {
  answeringWith,
  type Answer,
  type EngineFor,
  type Inspect,
  type Task,
} from "@kickout-lane/core";

export const inWorker =
  <R>(start: () => Worker): EngineFor<ImageBitmap, R> =>
  (answered) => {
    const listenTo = (worker: Worker) => {
      worker.onmessage = ({ data }: MessageEvent<Answer<ImageBitmap, R>>) => {
        answered(data);
      };
      return worker;
    };
    let worker = listenTo(start());
    return {
      send: (task) => {
        worker.postMessage(task, [task.picture]);
      },
      restart: () => {
        worker.terminate();
        worker = listenTo(start());
      },
    };
  };

type Scope = {
  onmessage: ((event: MessageEvent<Task<ImageBitmap>>) => void) | null;
  readonly postMessage: (
    answer: unknown,
    options: { transfer: Transferable[] },
  ) => void;
};

export const answerIn = <R>(
  scope: Scope,
  freshInspector: () => Inspect<ImageBitmap, R>,
) => {
  const { answer } = answeringWith(freshInspector, {
    now: () => performance.now(),
  });
  scope.onmessage = ({ data }) => {
    void answer(data).then((made) => {
      scope.postMessage(made, {
        transfer: made.picture ? [made.picture] : [],
      });
    });
  };
};
